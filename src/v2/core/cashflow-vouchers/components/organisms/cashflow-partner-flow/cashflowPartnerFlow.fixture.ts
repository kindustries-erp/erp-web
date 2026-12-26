import type { CashflowPartnerFlowPage } from "../../../domain/types/cashflowPartnerFlow.types";

const months = Array.from({ length: 12 }, (_, i) => ({
  month: `2026-${String(i + 1).padStart(2, "0")}`,
  cashIn: (40 + i * 5) * 1_000_000,
  cashOut: (30 + (i % 3) * 20) * 1_000_000,
}));

/** Số liệu mẫu cho story và test. */
export const cashflowPartnerFlowFixture: CashflowPartnerFlowPage = {
  items: [
    {
      partnerKey: "id_1",
      partnerId: "1",
      name: "Công ty Ví dụ A",
      cashIn: 594_000_000,
      cashOut: 0,
      net: 594_000_000,
      count: 6,
      lastDate: "2026-12-22",
      months,
    },
    {
      partnerKey: "name_ncc f",
      partnerId: null,
      name: "NCC F",
      cashIn: 0,
      cashOut: 518_000_000,
      net: -518_000_000,
      count: 4,
      lastDate: "2026-12-20",
      months,
    },
    {
      partnerKey: "blank",
      partnerId: null,
      name: null,
      cashIn: 12_000_000,
      cashOut: 12_000_000,
      net: 0,
      count: 9,
      lastDate: "2026-12-24",
      months,
    },
  ],
  pagination: { total: 3 },
  summary: {
    partners: 2,
    cashIn: 606_000_000,
    cashOut: 530_000_000,
    unlinked: 542_000_000,
  },
  compare: null,
};
