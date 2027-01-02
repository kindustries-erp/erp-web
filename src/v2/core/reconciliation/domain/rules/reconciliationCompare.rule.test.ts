import { describe, expect, it } from "vitest";
import type { ReconciliationCompareRow } from "../types/reconciliationCompare.types";
import {
  compareDifference,
  compareValue,
  filterCompareRows,
} from "./reconciliationCompare.rule";

const row = (
  over: Partial<ReconciliationCompareRow>,
): ReconciliationCompareRow => ({
  key: "k",
  kind: "CHANGED",
  entityCode: "SK-1",
  linkCode: null,
  field: null,
  money: false,
  from: null,
  to: null,
  fromLabel: null,
  toLabel: null,
  outsideEdit: false,
  edits: [],
  ...over,
});
const money = (n: number) => `${n}đ`;

describe("reconciliationCompare.rule", () => {
  it("lọc theo tab: Khác nhau bỏ dòng giữ nguyên", () => {
    const rows = [row({ kind: "SAME" }), row({ kind: "ADDED" }), row({})];
    expect(filterCompareRows(rows, "DIFF")).toHaveLength(2);
    expect(filterCompareRows(rows, "ADDED")).toHaveLength(1);
    expect(filterCompareRows(rows, "ALL")).toHaveLength(3);
  });

  it("chênh lệch chỉ tính cho số tiền, trống là 0", () => {
    expect(compareDifference(row({ money: true, from: "500.00" }))).toBe(-500);
    expect(compareDifference(row({ from: "a", to: "b" }))).toBeNull();
  });

  it("chữ hiển thị: tiền, nhãn, chỉ liên kết, trống", () => {
    const read = (over: Partial<ReconciliationCompareRow>) =>
      compareValue(row(over), "to", money, "Có liên kết");
    expect(read({ money: true, to: "1000.00" })).toBe("1000đ");
    expect(read({ to: "BANK_FEE", toLabel: "Phí ngân hàng" })).toBe(
      "Phí ngân hàng",
    );
    expect(read({ to: "LINKED" })).toBe("Có liên kết");
    expect(read({})).toBeNull();
  });
});
