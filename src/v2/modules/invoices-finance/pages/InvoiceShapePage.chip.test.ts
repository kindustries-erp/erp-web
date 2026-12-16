import { describe, expect, it } from "vitest";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import {
  buildInvoiceDirectionChipStats,
  buildInvoiceOverviewChipStats,
} from "./InvoiceShapePage.chip";

const t = (_key: string, fallback: string) => fallback;

describe("InvoiceShapePage chip stats", () => {
  const sampleStats: V2StatsResponse = {
    total: 100,
    groups: {
      directionCount: { IN: 40, OUT: 60 },
      directionTotal: { IN: 2_002_000_000, OUT: 3_729_000_000 },
      directionPreVat: { IN: 1_820_000_000, OUT: 3_390_000_000 },
    },
    metrics: {
      monthTotal: 5_731_000_000,
      monthPreVat: 5_210_000_000,
    },
  };

  it("trả object rỗng khi chưa có stats", () => {
    expect(buildInvoiceOverviewChipStats(undefined, t)).toEqual({});
    expect(buildInvoiceDirectionChipStats("IN", undefined, t)).toEqual({});
  });

  it("dựng metrics và tooltip cho tab Tổng quan", () => {
    const res = buildInvoiceOverviewChipStats(sampleStats, t);
    expect(res.metrics).toHaveLength(2);
    expect(res.metrics?.[0]?.tooltip).toBe("Bán ra tháng này");
    expect(res.metrics?.[1]?.tooltip).toBe("Mua vào tháng này");
    expect(res.tooltipRows).toHaveLength(4);
    expect(res.tooltipRows?.[3]?.tone).toBe("success");
  });

  it("dựng metrics tổng tiền & trước thuế cho tab Mua vào / Bán ra", () => {
    const inRes = buildInvoiceDirectionChipStats("IN", sampleStats, t);
    expect(inRes.metrics).toHaveLength(2);
    expect(inRes.metrics?.[0]?.tone).toBe("warning");
    expect(inRes.tooltipRows).toHaveLength(4);

    const outRes = buildInvoiceDirectionChipStats("OUT", sampleStats, t);
    expect(outRes.metrics?.[0]?.tone).toBe("success");
  });
});
