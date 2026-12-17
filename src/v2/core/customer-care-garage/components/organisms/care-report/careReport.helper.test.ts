import { describe, expect, it } from "vitest";
import { summarizeCareReport } from "./careReport.helper";

describe("summarizeCareReport", () => {
  it("gộp mọi chiến dịch theo nhóm trạng thái, chờ gửi không vào nhóm nào", () => {
    const sum = summarizeCareReport({
      month: "2026-12",
      messages: [
        {
          campaign: "THANKS_AFTER_SERVICE",
          byStatus: {
            SENT: 5,
            DELIVERED: 3,
            FAILED: 1,
            SKIPPED_OPT_OUT: 2,
            PENDING: 4,
          },
          total: 15,
          estimatedCost: 2000,
        },
        {
          campaign: "BIRTHDAY",
          byStatus: { UNKNOWN: 1, CANCELLED_DISABLED: 1 },
          total: 2,
          estimatedCost: 300,
        },
      ],
      feedbacks: { total: 0, averageRating: null, low: 0, open: 0, overdue: 0 },
      optOuts: {},
    });
    expect(sum).toMatchObject({
      total: 17,
      sent: 8,
      failed: 2,
      skipped: 3,
      cost: 2300,
    });
    expect(sum.byStatus[0]).toEqual(["SENT", 5]);
  });
});
