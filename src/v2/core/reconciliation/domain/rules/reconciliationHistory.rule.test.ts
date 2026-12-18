import { describe, expect, it } from "vitest";
import type { ReconciliationBatch } from "../types/reconciliation.types";
import {
  canDiscardBatch,
  canDownloadResult,
  historyChangeText,
  historyStatusKey,
} from "./reconciliationHistory.rule";

const batch = (over: Partial<ReconciliationBatch>): ReconciliationBatch => ({
  id: "b1",
  kind: "UPLOAD",
  status: "PREVIEWED",
  dateFrom: null,
  dateTo: null,
  fileName: "a.xlsx",
  changeCount: 8,
  actorName: null,
  createdAt: "2026-12-18T00:00:00Z",
  ...over,
});

describe("reconciliationHistory.rule", () => {
  it("nhãn theo loại và trạng thái; dòng hoàn tác không thành 'đã áp dụng'", () => {
    expect(
      historyStatusKey(batch({ kind: "EXPORT", status: "EXPORTED" })),
    ).toBe("exported");
    expect(historyStatusKey(batch({}))).toBe("pending");
    expect(historyStatusKey(batch({ status: "APPLIED" }))).toBe("applied");
    expect(historyStatusKey(batch({ status: "REVERTED" }))).toBe("reverted");
    expect(historyStatusKey(batch({ status: "DISCARDED" }))).toBe("discarded");
    expect(historyStatusKey(batch({ kind: "REVERT", status: "APPLIED" }))).toBe(
      "revertRecord",
    );
  });

  it("số thay đổi: lô đã áp có số đã áp thì 'x/y', còn lại chỉ tổng", () => {
    expect(
      historyChangeText(batch({ status: "APPLIED", appliedCount: 5 })),
    ).toBe("5/8");
    expect(historyChangeText(batch({ status: "APPLIED" }))).toBe("8");
    expect(historyChangeText(batch({ appliedCount: 0 }))).toBe("8");
  });

  it("bỏ chỉ cho lô chờ; file kết quả chỉ cho lô upload đã áp hoặc đã hoàn tác", () => {
    expect(canDiscardBatch(batch({}))).toBe(true);
    expect(canDiscardBatch(batch({ status: "APPLIED" }))).toBe(false);
    expect(canDownloadResult(batch({ status: "APPLIED" }))).toBe(true);
    expect(canDownloadResult(batch({ status: "REVERTED" }))).toBe(true);
    expect(
      canDownloadResult(batch({ status: "APPLIED", hasResultFile: false })),
    ).toBe(false);
    expect(canDownloadResult(batch({}))).toBe(false);
    expect(
      canDownloadResult(batch({ kind: "REVERT", status: "APPLIED" })),
    ).toBe(false);
  });
});
