import { describe, expect, it } from "vitest";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import { buildCashflowTabChipStats } from "./CashflowManagementPage.chip";

const t = (key: string) => key;

describe("buildCashflowTabChipStats", () => {
  it("trả object rỗng khi chưa có stats", () => {
    expect(buildCashflowTabChipStats("BANK", undefined, t)).toEqual({});
  });

  it("map số lượng, thu/chi và chia group từng tài khoản riêng trong tooltipRows", () => {
    const stats: V2StatsResponse = {
      total: 57,
      groups: {
        sourceCount: { BANK: 42, CASH: 15 },
        sourceCashIn: { BANK: 1_200_000_000, CASH: 300_000_000 },
        sourceCashOut: { BANK: 400_000_000, CASH: 400_000_000 },
        bankAccountCount: { "TCB 1903": 25, "VCB 8888": 17 },
        bankAccountCashIn: { "TCB 1903": 800_000_000, "VCB 8888": 400_000_000 },
        bankAccountCashOut: {
          "TCB 1903": 100_000_000,
          "VCB 8888": 300_000_000,
        },
        cashBookCount: { "Quỹ tiền mặt": 15 },
        cashBookCashIn: { "Quỹ tiền mặt": 300_000_000 },
        cashBookCashOut: { "Quỹ tiền mặt": 400_000_000 },
      },
      metrics: {
        totalCashIn: 1_500_000_000,
        totalCashOut: 800_000_000,
        netCashFlow: 700_000_000,
      },
    };

    const bank = buildCashflowTabChipStats("BANK", stats, t);
    expect(bank.badgeCount).toBe(42);
    expect(bank.badgeCountSuffix).toBe(
      "v2.cashflowManagement.tabs.stats.txSuffix",
    );
    expect(bank.metrics).toHaveLength(2);
    expect(bank.metrics?.[0]?.tone).toBe("success");
    expect(bank.metrics?.[1]?.tone).toBe("warning");
    // 2 tài khoản ngân hàng -> 2 group * 4 dòng = 8 dòng tooltip
    expect(bank.tooltipRows).toHaveLength(8);
    expect(bank.tooltipRows?.[0]?.label).toBe(
      "TCB 1903 (25 v2.cashflowManagement.tabs.stats.txSuffix)",
    );
    expect(bank.tooltipRows?.[4]?.label).toBe(
      "VCB 8888 (17 v2.cashflowManagement.tabs.stats.txSuffix)",
    );
    expect(bank.tooltipRows?.[3]?.tone).toBe("success");

    const cash = buildCashflowTabChipStats("CASH", stats, t);
    expect(cash.badgeCount).toBe(15);
    expect(cash.tooltipRows).toHaveLength(4);
    expect(cash.tooltipRows?.[0]?.label).toBe(
      "Quỹ tiền mặt (15 v2.cashflowManagement.tabs.stats.txSuffix)",
    );
    expect(cash.tooltipRows?.[3]?.tone).toBe("danger");
  });

  it("có khoản chờ hóa đơn thì thêm dòng Chưa có HĐ vào tooltip", () => {
    const stats = {
      total: 3,
      groups: {
        sourceCount: { BANK: 3 },
        invoiceStatusCount: { PENDING: 2, HAS: 1 },
      },
      metrics: {},
    } as unknown as V2StatsResponse;
    const rows = buildCashflowTabChipStats("BANK", stats, t).tooltipRows ?? [];
    expect(rows[rows.length - 1]).toEqual({
      label: "v2.cashflowVouchers.invoiceStatus.PENDING",
      value: "2 v2.cashflowManagement.tabs.stats.txSuffix",
      tone: "warning",
    });
    const none = buildCashflowTabChipStats(
      "BANK",
      { ...stats, groups: { sourceCount: { BANK: 3 } } } as V2StatsResponse,
      t,
    );
    expect(
      none.tooltipRows?.some((r) => String(r.label).includes("invoiceStatus")),
    ).toBe(false);
  });
});
