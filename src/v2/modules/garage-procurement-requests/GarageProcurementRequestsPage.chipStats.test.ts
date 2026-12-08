import { describe, expect, it } from "vitest";
import {
  buildOrderChipStat,
  buildRequestChipStat,
} from "./GarageProcurementRequestsPage.chipStats";

const t = (_: string, fallback: string) => fallback;

describe("chip stats mua hàng garage", () => {
  it("chưa có số liệu thì không thêm gì vào chip", () => {
    expect(buildRequestChipStat(undefined, t)).toBeUndefined();
    expect(buildOrderChipStat(undefined, t)).toBeUndefined();
  });

  it("đề nghị: tổng, chờ duyệt, chờ tôi duyệt, trạng thái thiếu là 0", () => {
    const stat = buildRequestChipStat(
      {
        total: 5,
        byStatus: { DRAFT: 2, PENDING_APPROVAL: 3 },
        byOrderingStatus: { NONE: 5 },
        awaitingMyApproval: 1,
        estimatedTotal: 1000,
      },
      t,
    )!;
    expect(stat.metrics.map((m) => m.value)).toEqual(["5", "3"]);
    const value = (name: string) =>
      stat.tooltipRows.find((r) => r.label === name)?.value;
    expect(value("Nháp")).toBe("2");
    expect(value("Trong đó chờ tôi duyệt")).toBe("1");
    expect(value("Đã duyệt")).toBe("0");
  });

  it("mọi nhóm tooltip đề nghị có tiêu đề, dòng tiêu đề không có value", () => {
    const rows = buildRequestChipStat(
      {
        total: 1,
        byStatus: {},
        byOrderingStatus: {},
        awaitingMyApproval: 0,
        estimatedTotal: 0,
      },
      t,
    )!.tooltipRows;
    const headings = rows
      .filter((r) => r.value === undefined)
      .map((r) => r.label);
    expect(headings).toEqual([
      "Theo trạng thái",
      "Tiến độ đặt hàng",
      "Tổng hợp",
    ]);
  });

  it("đơn mua: mỗi nhóm có tiêu đề, gồm nhóm tổng hợp cuối", () => {
    const rows = buildOrderChipStat(
      {
        total: 2,
        totalAmount: 500,
        byStatus: {},
        byFulfillmentStatus: {},
        byPaymentStatus: {},
      },
      t,
    )!.tooltipRows;
    const headings = rows
      .filter((r) => r.value === undefined)
      .map((r) => r.label);
    expect(headings).toEqual([
      "Theo trạng thái",
      "Nhận hàng",
      "Thanh toán",
      "Tổng hợp",
    ]);
  });
});
