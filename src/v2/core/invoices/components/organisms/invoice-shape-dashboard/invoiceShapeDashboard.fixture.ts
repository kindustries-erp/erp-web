import type { InvoiceOverviewDto } from "../../../domain/invoice.types";

const flow = (preVat: number) => ({
  count: 4,
  preVat,
  vat: preVat * 0.08,
  total: preVat * 1.08,
});

/** Số liệu mẫu cho story, test và chế độ dữ liệu mẫu của module. */
export const invoiceOverviewFixture: InvoiceOverviewDto = {
  totals: { out: flow(2_140_000_000), in: flow(1_160_000_000) },
  compare: { out: flow(1_880_000_000), in: flow(1_530_000_000) },
  months: Array.from({ length: 12 }, (_, i) => ({
    month: `2026-${String(i + 1).padStart(2, "0")}`,
    out: flow((1_400 + i * 60) * 1_000_000),
    in: flow((900 + i * 25) * 1_000_000),
  })),
  customers: {
    items: [
      { taxCode: "0100", name: "Khách A", count: 3, amount: 900_000_000 },
      { taxCode: null, name: "Khách B", count: 1, amount: 400_000_000 },
    ],
    others: 840_000_000,
  },
  suppliers: {
    items: [
      { taxCode: "0200", name: "NCC A", count: 2, amount: 1_160_000_000 },
    ],
    others: 0,
  },
};
