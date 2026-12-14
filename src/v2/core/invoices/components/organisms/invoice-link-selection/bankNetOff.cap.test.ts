import { describe, expect, it } from "vitest";
import { mergeSelectionKeys } from "./bankNetOff.helper";

const txn = (id: string, debitAmount: number) => ({
  id,
  transDate: "2026-12-01",
  debitAmount,
  creditAmount: 0,
});
const rows = { a: txn("a", 70), b: txn("b", 70) };

describe("mergeSelectionKeys với số còn phải cấn của hóa đơn", () => {
  it("tổng số điền sẵn không vượt phần còn lại của hóa đơn", () => {
    const next = mergeSelectionKeys(
      {},
      ["a", "b"],
      ["a", "b"],
      (id) => rows[id as keyof typeof rows],
      () => false,
      100,
    );
    expect([next.a.amount, next.b.amount]).toEqual([70, 30]);
  });
});
