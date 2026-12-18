import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchEventSource } = vi.hoisted(() => ({ fetchEventSource: vi.fn() }));
const auth = vi.hoisted(() => ({ token: "tok" }));
const api = vi.hoisted(() => ({
  listRuns: vi.fn(),
  getRun: vi.fn(),
  getRunLines: vi.fn(),
}));

vi.mock("@microsoft/fetch-event-source", () => ({ fetchEventSource }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (sel: (s: { accessToken: string }) => unknown) =>
    sel({ accessToken: auth.token }),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  V2_API_BASE_URL: "http://test",
  v2HttpClient: {},
}));
vi.mock("../api/einvoiceSyncFinanceApi", () => ({
  einvoiceSyncFinanceApi: api,
  EINVOICE_SYNC_STREAM_PATH: "/api/v2/einvoice-sync-finance/runs/stream",
  RUN_LINES_PAGE_SIZE: 1000,
}));

import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";
import { useInvoiceSyncRunsTracker } from "./useInvoiceSyncRunsTracker";

const runDto = (over = {}) => ({
  id: "r1",
  kind: "gdt-range",
  direction: "OUT",
  trigger: "cron",
  status: "running",
  current: 1,
  total: 4,
  lastMessage: null,
  currentItem: null,
  lastSeq: 2,
  startedBy: null,
  startedByName: null,
  startedAt: "2026-12-18T07:00:00.000Z",
  finishedAt: null,
  heartbeatAt: "2026-12-18T07:00:00.000Z",
  ...over,
});
const line = (seq: number) => ({
  seq,
  stage: "list",
  level: "info",
  message: `L${seq}`,
  currentItem: null,
  invoiceId: null,
  current: 0,
  total: 0,
  createdAt: "2026-12-18T07:00:00.000Z",
});

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useInvoiceSyncRunsTracker(), { wrapper });
  return { hook, invalidate };
}

const handlers = () => fetchEventSource.mock.calls[0][1];
const emit = (data: unknown) =>
  act(() => handlers().onmessage({ data: JSON.stringify(data) }));
const runs = () => useInvoiceSyncRunsStore.getState().runs;

describe("useInvoiceSyncRunsTracker", () => {
  beforeEach(() => {
    useInvoiceSyncRunsStore.getState().clear();
    auth.token = "tok";
    Object.values(api).forEach((fn) => fn.mockReset());
    fetchEventSource.mockReset().mockReturnValue(new Promise(() => {}));
    api.listRuns.mockResolvedValue({ items: [], pagination: {} });
    api.getRunLines.mockResolvedValue({ items: [], pagination: {} });
  });

  it("vào trang thấy lượt đang chạy (cron) kèm log cũ", async () => {
    api.listRuns.mockResolvedValue({ items: [runDto()], pagination: {} });
    api.getRunLines.mockResolvedValue({
      items: [line(1), line(2)],
      pagination: {},
    });
    setup();
    await waitFor(() => expect(runs().r1?.lines).toHaveLength(2));
    expect(api.listRuns).toHaveBeenCalledWith({
      status: "running",
      pageSize: 50,
    });
    expect(api.getRunLines).toHaveBeenCalledWith("r1", 0);
    expect(runs().r1).toMatchObject({
      status: "running",
      trigger: "cron",
      progress: 25,
    });
  });

  it("SSE nối tiếp log, bỏ trùng seq; lượt lạ thì tải lại danh sách lượt", async () => {
    const { invalidate } = setup();
    expect(fetchEventSource).toHaveBeenCalledWith(
      "http://test/api/v2/einvoice-sync-finance/runs/stream",
      expect.objectContaining({ headers: { Authorization: "Bearer tok" } }),
    );
    await act(async () => handlers().onopen({ ok: true, status: 200 }));
    expect(useInvoiceSyncRunsStore.getState().connected).toBe(true);

    emit({
      runId: "r9",
      seq: 1,
      message: "a",
      total: 0,
      current: 0,
      kind: "xml-import",
      direction: "IN",
    });
    emit({ runId: "r9", seq: 1, message: "a", total: 0, current: 0 });
    emit({ processId: "ping", message: "Ping" });
    expect(runs().r9.lines).toHaveLength(1);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["einvoice-sync-runs", "running"],
    });
  });

  it("lượt kết thúc khi drawer đóng thì làm mới bảng hóa đơn", async () => {
    const { invalidate } = setup();
    useInvoiceSyncRunsStore
      .getState()
      .register("r1", { kind: "gdt-range", direction: "OUT" });
    emit({
      runId: "r1",
      seq: 2,
      message: "Xong",
      stage: "done",
      completed: true,
      total: 1,
      current: 1,
    });
    expect(runs().r1.status).toBe("done");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["finance-invoices"] });
  });

  it("lượt trang tưởng còn chạy mà server không còn thì đọc lại trạng thái", async () => {
    useInvoiceSyncRunsStore
      .getState()
      .register("r1", { kind: "gdt-range", direction: "OUT" });
    api.getRun.mockResolvedValue(runDto({ status: "done", current: 4 }));
    setup();
    await waitFor(() => expect(runs().r1.status).toBe("done"));
    expect(api.getRun).toHaveBeenCalledWith("r1");
  });

  it("đổi token thì kết nối SSE mới và tải bù lượt đang chạy (F3)", async () => {
    const { hook, invalidate } = setup();
    await act(async () => handlers().onopen({ ok: true, status: 200 }));
    invalidate.mockClear();

    auth.token = "tok-2";
    hook.rerender();
    expect(fetchEventSource).toHaveBeenCalledTimes(2);
    const second = fetchEventSource.mock.calls[1][1];
    expect(second.headers).toEqual({ Authorization: "Bearer tok-2" });
    await act(async () => second.onopen({ ok: true, status: 200 }));
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["einvoice-sync-runs", "running"],
    });
  });
});
