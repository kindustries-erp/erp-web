import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ getRun: vi.fn(), getRunLines: vi.fn() }));
vi.mock("../api/einvoiceSyncFinanceApi", () => ({
  einvoiceSyncFinanceApi: api,
  RUN_LINES_PAGE_SIZE: 2,
}));

import { loadRunHistory, refreshRun } from "./invoiceSyncRuns.loader";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";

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
const run = {
  id: "r1",
  kind: "original-pdf",
  direction: "IN",
  trigger: "manual",
  status: "running",
  current: 0,
  total: 3,
  lastMessage: null,
  currentItem: null,
  lastSeq: 3,
  startedBy: "u1",
  startedByName: "Lio",
  startedAt: "2026-12-18T07:00:00.000Z",
  finishedAt: null,
  heartbeatAt: "2026-12-18T07:00:00.000Z",
};

describe("invoiceSyncRuns.loader", () => {
  const qc = new QueryClient();
  beforeEach(() => {
    useInvoiceSyncRunsStore.getState().clear();
    api.getRun.mockReset();
    api.getRunLines.mockReset();
  });

  it("nối lượt theo runId (409): đọc thông tin rồi đọc log nhiều trang", async () => {
    api.getRun.mockResolvedValue(run);
    api.getRunLines
      .mockResolvedValueOnce({ items: [line(1), line(2)] })
      .mockResolvedValueOnce({ items: [line(3)] });
    await loadRunHistory(qc, "r1", { withMeta: true });
    const r = useInvoiceSyncRunsStore.getState().runs.r1;
    expect(r.startedByName).toBe("Lio");
    expect(r.lines.map((l) => l.seq)).toEqual([1, 2, 3]);
    expect(api.getRunLines.mock.calls.map((c) => c[1])).toEqual([0, 2]);
  });

  it("lượt chưa có trên server (404) thì bỏ qua, không ném lỗi", async () => {
    api.getRun.mockRejectedValue(new Error("404"));
    expect(await refreshRun(qc, "r1")).toBe(false);
    await loadRunHistory(qc, "r1", { withMeta: true });
    expect(api.getRunLines).not.toHaveBeenCalled();
  });

  it("đọc log lỗi vẫn đánh dấu đã nạp để theo dõi tiếp bằng SSE", async () => {
    useInvoiceSyncRunsStore.getState().seed(run as never);
    api.getRunLines.mockRejectedValue(new Error("500"));
    await loadRunHistory(qc, "r1");
    expect(useInvoiceSyncRunsStore.getState().runs.r1.historyLoaded).toBe(true);
  });
});
