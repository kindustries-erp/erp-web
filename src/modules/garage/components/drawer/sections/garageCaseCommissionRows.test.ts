import { describe, expect, it } from "vitest";
import { buildCaseCommissionRows } from "./garageCaseCommissionRows";

describe("buildCaseCommissionRows", () => {
  it("ưu tiên số của lãi gộp, bỏ loại bằng 0", () => {
    const rows = buildCaseCommissionRows(
      { kgaraCommissions: { general: 1, assessor: 1, broker: 1 } },
      { kgaraCommissions: { general: 300, assessor: 0, broker: 100 } },
    );

    expect(rows.map((row) => [row.key, row.amount])).toEqual([
      ["cases.drawer.commissionBroker", 100],
      ["cases.drawer.commissionGeneral", 300],
    ]);
  });

  it("không có số hoa hồng thì không có dòng", () => {
    expect(buildCaseCommissionRows({})).toEqual([]);
  });
});
