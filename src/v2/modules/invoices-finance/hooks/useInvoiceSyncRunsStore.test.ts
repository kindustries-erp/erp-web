import { beforeEach, describe, expect, it } from "vitest";
import type { EinvoiceSyncRunDto } from "../api/dtos/einvoiceSyncRun.dto";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  selectHasRunningSync,
  useInvoiceSyncRunsStore,
} from "./useInvoiceSyncRunsStore";

const s = () => useInvoiceSyncRunsStore.getState();
const ev = (over: Partial<InvoiceSyncEventDto> = {}): InvoiceSyncEventDto => ({
  processId: "sync-progress",
  type: "bulk",
  total: 2,
  current: 1,
  message: "đang chạy",
  completed: false,
  runId: "r1",
  seq: 1,
  kind: "gdt-range",
  direction: "IN",
  ...over,
});
const dto = (over: Partial<EinvoiceSyncRunDto> = {}): EinvoiceSyncRunDto => ({
  id: "cron-1",
  kind: "gdt-range",
  direction: "OUT",
  trigger: "cron",
  status: "running",
  current: 3,
  total: 10,
  lastMessage: null,
  currentItem: null,
  lastSeq: 5,
  startedBy: null,
  startedByName: null,
  startedAt: "2026-12-18T09:00:00Z",
  finishedAt: null,
  heartbeatAt: "2026-12-18T09:01:00Z",
  ...over,
});

describe("useInvoiceSyncRunsStore", () => {
  beforeEach(() => s().clear());

  it("register + applyEvent: lượt của mình chạy rồi xong, chấm header bật rồi tắt", () => {
    s().register("r1", { kind: "gdt-range", direction: "IN" });
    s().applyEvent(ev());
    expect(selectHasRunningSync(s())).toBe(true);
    s().applyEvent(ev({ seq: 2, stage: "done", completed: true }));
    expect(s().runs.r1.status).toBe("done");
    expect(s().runs.r1.lines.map((l) => l.seq)).toEqual([1, 2]);
    expect(selectHasRunningSync(s())).toBe(false);
  });

  it("seed + mergeLines: lượt cron nạp log cũ, bỏ trùng theo seq", () => {
    s().seed(dto());
    const line = (seq: number) => ({
      seq,
      stage: "list" as const,
      level: "info" as const,
      message: `dòng ${seq}`,
      currentItem: null,
      invoiceId: null,
      current: seq,
      total: 10,
      createdAt: "2026-12-18T09:00:00Z",
    });
    s().mergeLines("cron-1", [line(1), line(2)]);
    s().mergeLines("cron-1", [line(2), line(3)]);
    expect(s().runs["cron-1"]).toMatchObject({
      trigger: "cron",
      direction: "OUT",
      historyLoaded: true,
    });
    expect(s().runs["cron-1"].lines.map((l) => l.seq)).toEqual([1, 2, 3]);
  });

  it("fail, complete, discardEmpty và clear", () => {
    s().register("a", { kind: "gdt-range", direction: "IN" });
    s().fail("a", "Lỗi mạng");
    expect(s().runs.a.status).toBe("error");

    s().register("b", { kind: "xml-import", direction: "IN" });
    s().complete("b");
    expect(s().runs.b.status).toBe("done");

    s().register("c", { kind: "gdt-range", direction: "OUT" });
    s().discardEmpty("c");
    expect(s().runs.c).toBeUndefined();

    s().setConnected(true);
    s().clear();
    expect(s().runs).toEqual({});
    expect(s().connected).toBe(false);
  });
});
