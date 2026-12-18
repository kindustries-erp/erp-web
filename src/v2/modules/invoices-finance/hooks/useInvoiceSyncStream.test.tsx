import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchEventSource } = vi.hoisted(() => ({ fetchEventSource: vi.fn() }));

vi.mock("@microsoft/fetch-event-source", () => ({ fetchEventSource }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (sel: (s: { accessToken: string }) => unknown) =>
    sel({ accessToken: "tok" }),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  V2_API_BASE_URL: "http://test",
  v2HttpClient: {},
}));

import { useInvoiceSyncStream } from "./useInvoiceSyncStream";

const handlers = () => fetchEventSource.mock.calls[0][1];
const emit = (data: unknown) =>
  act(() => handlers().onmessage({ data: JSON.stringify(data) }));

describe("useInvoiceSyncStream", () => {
  beforeEach(() => {
    fetchEventSource.mockReset().mockReturnValue(new Promise(() => {}));
  });

  it("không kết nối khi drawer đóng", () => {
    renderHook(() => useInvoiceSyncStream(false));
    expect(fetchEventSource).not.toHaveBeenCalled();
  });

  it("kết nối SSE bằng token, chỉ nhận sự kiện của lượt vừa start", async () => {
    const { result } = renderHook(() => useInvoiceSyncStream(true));
    expect(fetchEventSource).toHaveBeenCalledWith(
      "http://test/api/v1/erp-invoices/portal/progress",
      expect.objectContaining({ headers: { Authorization: "Bearer tok" } }),
    );
    await act(async () => handlers().onopen({ ok: true, status: 200 }));
    expect(result.current.connected).toBe(true);

    let runId = "";
    act(() => {
      runId = result.current.start();
    });
    emit({ processId: "ping", message: "Ping" });
    emit({ runId: "other", message: "cron", total: 0, current: 0 });
    emit({
      runId,
      message: "Phiên Cổng hợp lệ",
      stage: "session",
      total: 0,
      current: 0,
    });
    emit({
      runId,
      message: "Hoàn tất",
      stage: "done",
      level: "success",
      completed: true,
      total: 2,
      current: 2,
    });

    expect(result.current.run.status).toBe("done");
    expect(result.current.run.lines.map((l) => l.message)).toEqual([
      "Phiên Cổng hợp lệ",
      "Hoàn tất",
    ]);
  });

  it("fail và reset; lỗi mạng thì báo mất kết nối và cho thử lại", async () => {
    const { result } = renderHook(() => useInvoiceSyncStream(true));
    act(() => {
      result.current.start();
    });
    act(() => result.current.fail("Lỗi 500"));
    expect(result.current.run.status).toBe("error");

    let retry: unknown;
    act(() => {
      retry = handlers().onerror(new Error("net"));
    });
    expect(retry).toBe(3000);
    expect(result.current.connected).toBe(false);

    act(() => result.current.reset());
    expect(result.current.run).toMatchObject({ status: "idle", runId: null });
  });

  it("đóng drawer thì hủy kết nối", () => {
    const { rerender } = renderHook(({ open }) => useInvoiceSyncStream(open), {
      initialProps: { open: true },
    });
    const { signal } = handlers();
    rerender({ open: false });
    expect(signal.aborted).toBe(true);
  });
});
