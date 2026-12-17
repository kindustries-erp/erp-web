import { describe, expect, it } from "vitest";
import type { V2TabTooltipRow } from "@/v2/shared/components/molecules/v2-tab-bar";
import { buildGarageVoucherChipStat } from "./GarageStockVouchersPage.chipStats";

const t = (_key: string, fallback: string) => fallback;
const types = [{ code: "ISSUE", label: "Xuất kho" }];
const stats = {
  total: 4,
  groups: {
    type: { ISSUE: 3 },
    status: { DRAFT: 1, POSTED: 3 },
    amountByType: { ISSUE: 100 },
  },
  metrics: { totalAmount: 150 },
};
const headings = (rows: V2TabTooltipRow[] = []) =>
  rows.filter((row) => row.value === undefined).map((row) => row.label);

describe("buildGarageVoucherChipStat", () => {
  it("tab Tất cả: tổng phiếu, nhóm trạng thái, loại và giá trị", () => {
    const result = buildGarageVoucherChipStat(stats, t, undefined, types);

    expect(result.badgeCount).toBe(4);
    expect(headings(result.tooltipRows)).toEqual([
      "Theo trạng thái",
      "Theo loại",
      "Giá trị (không gồm phiếu hủy)",
    ]);
  });

  it("tab theo loại: số phiếu và giá trị của loại đó", () => {
    const result = buildGarageVoucherChipStat(stats, t, "ISSUE", types);

    expect(result.badgeCount).toBe(3);
    expect(headings(result.tooltipRows)).toEqual([
      "Tổng hợp",
      "Giá trị (không gồm phiếu hủy)",
    ]);
  });

  it("chưa có dữ liệu thì chip không hiện số", () => {
    expect(buildGarageVoucherChipStat(undefined, t, undefined, types)).toEqual(
      {},
    );
  });
});
