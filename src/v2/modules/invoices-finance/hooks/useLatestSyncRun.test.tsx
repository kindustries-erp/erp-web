import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ listRuns: vi.fn() }));
vi.mock("../api/einvoiceSyncFinanceApi", () => ({
  einvoiceSyncFinanceApi: api,
}));
const { loadRunHistory } = vi.hoisted(() => ({ loadRunHistory: vi.fn() }));
vi.mock("./invoiceSyncRuns.loader", () => ({
  loadRunHistory,
  SYNC_RUNS_QUERY_KEY: ["einvoice-sync-runs"],
}));

import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";
import { LATEST_RUN_LOOKUP_SIZE, useLatestSyncRun } from "./useLatestSyncRun";

const s = () => useInvoiceSyncRunsStore.getState();
const dto = (id: string, kind: string, status = "done") => ({
  id,
  kind,
  direction: "IN",
  trigger: "manual",
  status,
  current: 7,
  total: 7,
  lastMessage: "xong",
  currentItem: null,
  lastSeq: 100,
  startedBy: null,
  startedByName: null,
  startedAt: "2026-12-18T09:08:58Z",
  finishedAt: "2026-12-18T09:12:29Z",
  heartbeatAt: "2026-12-18T09:12:29Z",
});

const render = (enabled = true) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(
    () =>
      useLatestSyncRun({
        kinds: ["gdt-range", "xml-import"],
        direction: "IN",
        enabled,
      }),
    { wrapper },
  );
};

describe("useLatestSyncRun", () => {
  beforeEach(() => {
    s().clear();
    api.listRuns.mockReset();
    loadRunHistory.mockReset();
  });

  it("trang chưa có lượt (vừa tải lại): đọc lượt gần nhất cùng loại, ghép vào store, nạp log", async () => {
    api.listRuns.mockResolvedValue({
      items: [dto("pdf-1", "original-pdf"), dto("run-1", "gdt-range")],
      pagination: {},
    });
    render();
    await waitFor(() => expect(s().runs["run-1"]).toBeDefined());
    expect(api.listRuns).toHaveBeenCalledWith({
      direction: "IN",
      pageSize: LATEST_RUN_LOOKUP_SIZE,
    });
    expect(s().runs["run-1"]).toMatchObject({ status: "done", lastSeq: 100 });
    expect(s().runs["pdf-1"]).toBeUndefined();
    expect(loadRunHistory).toHaveBeenCalledWith(expect.anything(), "run-1");
  });

  it("drawer đóng hoặc trang đã có lượt cùng loại: không gọi API", () => {
    render(false);
    s().seed(dto("known", "gdt-range") as never);
    render(true);
    expect(api.listRuns).not.toHaveBeenCalled();
  });
});
