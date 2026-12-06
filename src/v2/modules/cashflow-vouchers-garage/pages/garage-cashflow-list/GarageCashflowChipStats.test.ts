import { describe, expect, it } from "vitest";
import type { GarageCashflowDashboard } from "../../api";
import { buildGarageCashflowChipStats } from "./GarageCashflowChipStats";
import { GarageCashflowTab } from "./garageCashflowList.config";

const t = (_key: string, fallback: string) => fallback;

const dashboard: GarageCashflowDashboard = {
  receiptPaid: 739_370_000,
  paymentPaid: 819_440_000,
  netPaid: -80_070_000,
  receiptExpected: 1_200_000,
  paymentExpected: 4_500_000,
  voucherCount: 42,
};

describe("buildGarageCashflowChipStats", () => {
  it("chưa có dashboard thì không có số liệu nào", () => {
    expect(buildGarageCashflowChipStats(undefined, t)).toEqual({});
  });

  it("Tổng quan có đã thu và đã chi, kèm số đầy đủ", () => {
    const stats = buildGarageCashflowChipStats(dashboard, t);
    const metrics = stats[GarageCashflowTab.OVERVIEW]?.metrics ?? [];
    expect(metrics.map((m) => m.value)).toEqual(["739.37M ₫", "819.44M ₫"]);
    expect(metrics[0]?.fullValue).toBe("739.370.000 ₫");
    expect(metrics[0]?.tooltip).toBe("Đã thu");
    expect(metrics[1]?.tooltip).toBe("Đã chi");
    expect(stats[GarageCashflowTab.OVERVIEW]?.badgeCount).toBeUndefined();
  });

  it("Phiếu thu chi có số phiếu trong kỳ và dự thu, dự chi", () => {
    const stats = buildGarageCashflowChipStats(dashboard, t);
    const vouchers = stats[GarageCashflowTab.VOUCHERS];
    expect(vouchers?.badgeCount).toBe(42);
    expect(vouchers?.badgeCountSuffix).toBe("phiếu");
    expect(vouchers?.metrics?.map((m) => m.fullValue)).toEqual([
      "1.200.000 ₫",
      "4.500.000 ₫",
    ]);
    expect(vouchers?.metrics?.[1]?.tooltip).toBe("Dự chi (gồm chờ duyệt)");
  });
});
