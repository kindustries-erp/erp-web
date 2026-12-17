import { describe, expect, it } from "vitest";
import { toOrderStats, toRequestStats } from "./garageProcurementStats";

describe("mapper stats mua hàng", () => {
  it("đọc khung chung của đề nghị mua", () => {
    expect(
      toRequestStats({
        total: 5,
        groups: { status: { DRAFT: 5 }, orderingStatus: { NONE: 5 } },
        metrics: { awaitingMyApproval: 1, estimatedTotal: 700 },
      }),
    ).toEqual({
      total: 5,
      byStatus: { DRAFT: 5 },
      byOrderingStatus: { NONE: 5 },
      awaitingMyApproval: 1,
      estimatedTotal: 700,
    });
  });

  it("thiếu nhóm thì trả rỗng, không lỗi", () => {
    expect(toOrderStats({ total: null, groups: {}, metrics: {} })).toEqual({
      total: 0,
      byStatus: {},
      byFulfillmentStatus: {},
      byPaymentStatus: {},
      totalAmount: 0,
    });
  });
});
