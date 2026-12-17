import { describe, expect, it } from "vitest";
import { toGarageDebtsStats } from "./garageDebtsStats";

describe("toGarageDebtsStats", () => {
  it("ghép tổng hợp và tuổi nợ hai chiều theo mốc", () => {
    const result = toGarageDebtsStats({
      total: null,
      groups: {
        agingReceivable: { criticalOverdue90Plus: 10 },
        agingPayable: { criticalOverdue90Plus: 4 },
      },
      metrics: { totalReceivable: 100 },
    });

    expect(result.summary.totalReceivable).toBe(100);
    expect(result.timeHorizons.criticalOverdue90Plus).toEqual({
      receivable: 10,
      payable: 4,
      net: 6,
    });
    expect(result.timeHorizons.nextWeekDue.receivable).toBe(0);
  });
});
