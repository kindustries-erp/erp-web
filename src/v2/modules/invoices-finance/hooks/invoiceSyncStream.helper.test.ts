import { describe, expect, it } from "vitest";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  appendLine,
  applySyncEvent,
  createSyncRunId,
  failSyncRun,
  IDLE_SYNC_STATE,
  MAX_SYNC_LINES,
  startSyncRun,
  completeSyncRun,
} from "./invoiceSyncStream.helper";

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

describe("invoiceSyncStream.helper", () => {
  it("bỏ qua sự kiện khi chưa có lượt hoặc khác runId / không có runId", () => {
    expect(applySyncEvent(IDLE_SYNC_STATE, ev())).toBe(IDLE_SYNC_STATE);
    const running = startSyncRun("r1");
    expect(applySyncEvent(running, ev({ runId: "r2" }))).toBe(running);
    expect(applySyncEvent(running, ev({ runId: undefined }))).toBe(running);
  });

  it("thêm dòng theo bước, tính phần trăm, giữ hóa đơn đang xử lý", () => {
    let s = startSyncRun("r1");
    s = applySyncEvent(
      s,
      ev({ stage: "list", message: "Trang 1", total: 4 }),
      1,
    );
    s = applySyncEvent(
      s,
      ev({
        stage: "store",
        level: "success",
        message: "Thêm mới",
        current: 1,
        total: 4,
        currentItem: "HĐ 1 · C26",
        invoiceId: "i1",
      }),
      2,
    );
    expect(s.status).toBe("running");
    expect(s.progress).toBe(25);
    expect(s.currentItem).toBe("HĐ 1 · C26");
    expect(s.lines).toEqual([
      { at: 1, message: "Trang 1", level: "info", stage: "list" },
      {
        at: 2,
        message: "Thêm mới",
        level: "success",
        stage: "store",
        currentItem: "HĐ 1 · C26",
        invoiceId: "i1",
      },
    ]);
  });

  it("dòng cuối done: success -> done 100%, error -> error", () => {
    const ok = applySyncEvent(
      startSyncRun("r1"),
      ev({ stage: "done", completed: true, level: "success" }),
    );
    expect(ok).toMatchObject({ status: "done", progress: 100 });
    const bad = applySyncEvent(
      startSyncRun("r1"),
      ev({ stage: "done", completed: true, level: "error" }),
    );
    expect(bad.status).toBe("error");
    const warn = applySyncEvent(
      startSyncRun("r1"),
      ev({ stage: "done", completed: true, level: "warn" }),
    );
    expect(warn.status).toBe("done");
  });

  it("giới hạn số dòng và failSyncRun thêm dòng lỗi", () => {
    let s = startSyncRun("r1");
    for (let i = 0; i < MAX_SYNC_LINES + 5; i++)
      s = applySyncEvent(s, ev({ message: String(i) }));
    expect(s.lines).toHaveLength(MAX_SYNC_LINES);
    expect(s.lines[0].message).toBe("5");
    const failed = failSyncRun(s, "Mất kết nối", 9);
    expect(failed.status).toBe("error");
    expect(failed.lines[failed.lines.length - 1]).toMatchObject({
      level: "error",
      at: 9,
    });
  });

  it("createSyncRunId trả uuid v4 kể cả khi không có randomUUID", () => {
    const re =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    expect(createSyncRunId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    const original = globalThis.crypto.randomUUID;
    Object.defineProperty(globalThis.crypto, "randomUUID", {
      value: undefined,
      configurable: true,
    });
    try {
      expect(createSyncRunId()).toMatch(re);
    } finally {
      Object.defineProperty(globalThis.crypto, "randomUUID", {
        value: original,
        configurable: true,
      });
    }
  });
});

describe("completeSyncRun", () => {
  it("đóng đúng lượt đang running, giữ nguyên lượt khác hoặc đã kết thúc", () => {
    const running = { ...startSyncRun("r1"), currentItem: "HĐ 1" };
    expect(completeSyncRun(running, "r1")).toMatchObject({
      status: "done",
      progress: 100,
      currentItem: undefined,
    });
    expect(completeSyncRun(running, "r2")).toBe(running);
    const failed = failSyncRun(running, "lỗi");
    expect(completeSyncRun(failed, "r1")).toBe(failed);
  });

  it("appendLine: chèn theo seq, bỏ dòng trùng, dòng không seq nối cuối", () => {
    const l = (seq?: number) => ({
      at: 0,
      message: String(seq),
      level: "info" as const,
      seq,
    });
    let lines = appendLine([], l(2));
    lines = appendLine(lines, l(4));
    lines = appendLine(lines, l(3));
    const same = appendLine(lines, l(3));
    expect(same).toBe(lines);
    lines = appendLine(lines, l());
    lines = appendLine(lines, l(1));
    expect(lines.map((x) => x.seq)).toEqual([1, 2, 3, 4, undefined]);
  });
});
