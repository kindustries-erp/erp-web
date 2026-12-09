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

  it("mọi nhóm tooltip bắt đầu bằng một tiêu đề (dòng không có value)", () => {
    const stats = buildGarageCashflowChipStats(dashboard, t);
    for (const key of [
      GarageCashflowTab.OVERVIEW,
      GarageCashflowTab.VOUCHERS,
    ]) {
      const rows = stats[key]?.tooltipRows ?? [];
      expect(rows[0]?.value).toBeUndefined();
      expect(rows[0]?.label).toBe("Trong kỳ");
      expect(
        rows.find((row) => row.label === "Dự kiến")?.value,
      ).toBeUndefined();
    }
  });

  it("tooltip có icon và thanh so sánh theo số lớn nhất", () => {
    // Bỏ dòng tiêu đề nhóm (không có value); còn lại: Đã thu, Đã chi, Dự thu, Dự chi
    const rows = (
      buildGarageCashflowChipStats(dashboard, t)[GarageCashflowTab.VOUCHERS]
        ?.tooltipRows ?? []
    ).filter((row) => row.value !== undefined);
    expect(rows.every((row) => row.icon)).toBe(true);
    expect(rows[1]?.share).toBe(100);
    expect(rows[0]?.share).toBeCloseTo((739_370_000 / 819_440_000) * 100);
  });

  it("Phiếu thu chi thêm nhóm tuần này với thang riêng", () => {
    const rows =
      buildGarageCashflowChipStats(dashboard, t, undefined, {
        range: { from: "2026-12-07", to: "2026-12-13" },
        dashboard: {
          ...dashboard,
          voucherCount: 3,
          receiptPaid: 2_000_000_000,
        },
      })[GarageCashflowTab.VOUCHERS]?.tooltipRows ?? [];
    // Nhóm: 0 Trong kỳ, 1–2 đã thu/chi, 3 Dự kiến, 4–5 dự thu/chi, 6 tiêu đề tuần, 7 số phiếu, 8–9 thu/chi tuần
    expect(rows[6]?.label).toBe("Tuần này (07/12 – 13/12)");
    expect(rows[7]?.value).toBe("3");
    expect(rows[8]?.share).toBe(100);
    expect(rows[2]?.share).toBe(100);
    // Mọi dòng có màu phải dùng tên tone, không phải component icon
    for (const row of rows) {
      if (row.tone) expect(typeof row.tone).toBe("string");
    }
  });
});
