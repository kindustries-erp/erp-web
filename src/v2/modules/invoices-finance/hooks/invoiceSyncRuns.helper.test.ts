import { describe, expect, it } from "vitest";
import type { EinvoiceSyncRunDto } from "../api/dtos/einvoiceSyncRun.dto";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  applyRunEvent,
  completeRun,
  contiguousSeqEnd,
  discardEmptyRun,
  failRun,
  findActiveRun,
  findLatestRun,
  finishedRunIds,
  mergeRunLines,
  newTrackedRun,
  registerLocalRun,
  seedRun,
  type TrackedSyncRun,
} from "./invoiceSyncRuns.helper";

const ev = (over: Partial<InvoiceSyncEventDto> = {}): InvoiceSyncEventDto => ({
  processId: "sync-progress",
  type: "bulk",
  total: 0,
  current: 0,
  message: "m",
  completed: false,
  runId: "r1",
  ...over,
});

const dto = (over: Partial<EinvoiceSyncRunDto> = {}): EinvoiceSyncRunDto => ({
  id: "r1",
  kind: "gdt-range",
  direction: "OUT",
  trigger: "cron",
  status: "running",
  current: 2,
  total: 4,
  lastMessage: "x",
  currentItem: "HĐ 2",
  lastSeq: 3,
  startedBy: null,
  startedByName: null,
  startedAt: "2026-12-18T07:00:00.000Z",
  finishedAt: null,
  heartbeatAt: "2026-12-18T07:00:05.000Z",
  ...over,
});

const line = (seq: number) => ({
  seq,
  stage: "list" as const,
  level: "info" as const,
  message: `L${seq}`,
  currentItem: null,
  invoiceId: null,
  current: 0,
  total: 0,
  createdAt: "2026-12-18T07:00:00.000Z",
});

describe("invoiceSyncRuns.helper", () => {
  it("lượt lạ từ SSE được thêm vào với chiều, loại, nguồn chạy", () => {
    const runs = applyRunEvent(
      {},
      ev({ seq: 1, kind: "gdt-range", direction: "IN", trigger: "cron" }),
    );
    expect(runs.r1).toMatchObject({
      status: "running",
      kind: "gdt-range",
      direction: "IN",
      trigger: "cron",
      lastSeq: 1,
    });
    expect(applyRunEvent(runs, ev({ runId: undefined }))).toBe(runs);
  });

  it("bỏ trùng theo seq và chèn log cũ đúng thứ tự", () => {
    let runs = applyRunEvent({}, ev({ seq: 3, message: "L3" }));
    runs = applyRunEvent(runs, ev({ seq: 3, message: "L3" }));
    expect(runs.r1.lines).toHaveLength(1);
    expect(runs.r1.historyLoaded).toBe(false);

    runs = mergeRunLines(runs, "r1", [line(1), line(2), line(3)]);
    expect(runs.r1.lines.map((l) => l.message)).toEqual(["L1", "L2", "L3"]);
    expect(runs.r1.historyLoaded).toBe(true);
    expect(mergeRunLines(runs, "khac", [line(1)])).toBe(runs);
  });

  it("lượt do tab này mở đã đủ log từ đầu, không ghi đè lượt đã có", () => {
    const runs = registerLocalRun({}, "r1", {
      kind: "xml-import",
      direction: "OUT",
    });
    expect(runs.r1).toMatchObject({
      status: "running",
      trigger: "manual",
      historyLoaded: true,
    });
    expect(registerLocalRun(runs, "r1", { kind: "x" })).toBe(runs);
  });

  it("ghép thông tin từ API; interrupted coi là lỗi", () => {
    let runs = seedRun({}, dto());
    expect(runs.r1).toMatchObject({
      progress: 50,
      currentItem: "HĐ 2",
      lastSeq: 3,
    });
    runs = seedRun(runs, dto({ status: "interrupted" }));
    expect(runs.r1.status).toBe("error");
    expect(runs.r1.currentItem).toBeUndefined();
  });

  it("tìm lượt đang chạy mới nhất theo loại và chiều", () => {
    let runs = seedRun({}, dto({ id: "a", startedAt: "2026-12-18T01:00:00Z" }));
    runs = seedRun(runs, dto({ id: "b", startedAt: "2026-12-18T02:00:00Z" }));
    runs = seedRun(runs, dto({ id: "c", direction: "IN" }));
    expect(findActiveRun(runs, ["gdt-range"], "OUT")?.runId).toBe("b");
    expect(findActiveRun(runs, ["original-pdf"], "OUT")).toBeUndefined();
  });

  it("báo lượt vừa kết thúc; fail/complete chỉ đụng đúng lượt", () => {
    const prev = seedRun({}, dto());
    const done = completeRun(prev, "r1");
    expect(finishedRunIds(prev, done)).toEqual(["r1"]);
    expect(finishedRunIds(done, done)).toEqual([]);
    expect(failRun(prev, "r1", "hỏng").r1.status).toBe("error");
    expect(failRun(prev, "khac", "x")).toBe(prev);
  });

  it("chỉ bỏ lượt tạm chưa có dòng nào từ server", () => {
    const tmp = registerLocalRun({}, "t", { kind: "gdt-range" });
    expect(discardEmptyRun(tmp, "t").t).toBeUndefined();
    const live = applyRunEvent(tmp, ev({ runId: "t", seq: 1 }));
    expect(discardEmptyRun(live, "t")).toBe(live);
  });

  it("seq liền mạch cuối", () => {
    expect(contiguousSeqEnd([])).toBe(0);
    expect(contiguousSeqEnd([{ seq: 1 }, { seq: 2 }, {}, { seq: 5 }])).toBe(2);
    expect(contiguousSeqEnd([{ seq: 7 }, { seq: 8 }])).toBe(8);
  });
});

describe("findLatestRun", () => {
  const run = (
    runId: string,
    over: Partial<TrackedSyncRun>,
  ): TrackedSyncRun => ({
    ...newTrackedRun(runId, { kind: "gdt-range", direction: "OUT" }),
    ...over,
  });
  it("lấy lượt mới nhất cùng loại và chiều, kể cả đã xong", () => {
    const runs = {
      a: run("a", { startedAt: "2026-12-18T01:00:00Z", status: "done" }),
      b: run("b", { startedAt: "2026-12-18T02:00:00Z", status: "error" }),
      c: run("c", { startedAt: "2026-12-18T03:00:00Z", kind: "original-pdf" }),
      d: run("d", { startedAt: "2026-12-18T04:00:00Z", direction: "IN" }),
    };
    expect(findLatestRun(runs, ["gdt-range"], "OUT")?.runId).toBe("b");
  });
  it("lượt chưa biết giờ bắt đầu coi là mới nhất; không có thì undefined", () => {
    const runs = {
      a: run("a", { startedAt: "2026-12-18T01:00:00Z" }),
      b: run("b", { startedAt: null }),
    };
    expect(findLatestRun(runs, ["gdt-range"], "OUT")?.runId).toBe("b");
    expect(findLatestRun(runs, ["xml-import"], "OUT")).toBeUndefined();
  });
});
