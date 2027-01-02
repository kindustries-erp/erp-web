import type {
  FinanceReconInvoice,
  FinanceReconSource,
  FinanceReconView,
} from "../domain/financeRecon.type";

const source = (
  id: string,
  over: Partial<FinanceReconSource> = {},
): FinanceReconSource => ({
  id,
  code: `BNK-${id}`,
  date: "2026-08-03",
  description: `Chuyen khoan ${id}`,
  counterparty: "",
  direction: "IN",
  amount: 5_000_000,
  account: "BIDV 001",
  partnerId: null,
  purpose: null,
  branchIds: [],
  note: null,
  loan: false,
  ...over,
});
const invoice = (
  id: string,
  over: Partial<FinanceReconInvoice> = {},
): FinanceReconInvoice => ({
  id,
  code: `C26T-${id}`,
  invoiceNo: id,
  date: "2026-08-02",
  direction: "IN",
  party: `Khách ${id}`,
  taxCode: "",
  partnerId: null,
  total: 3_000_000,
  open: 3_000_000,
  elsewhere: 0,
  usable: true,
  purposeId: null,
  note: null,
  ...over,
});

/** Số ví dụ: s1 chưa cấn, s2 đã cấn một phần, s3 do phiếu garage cấn, s4 trả lãi, s5 chi, s6 ngoài kỳ. */
export const financeReconFixture: FinanceReconView = {
  id: "session",
  version: 1,
  sourceType: "BANK",
  dateFrom: "2026-08-01",
  dateTo: "2026-08-31",
  at: "2026-08-31T02:00:00Z",
  documents: { from: "2025-10-01", to: "2026-12-31" },
  sources: [
    source("s1", { partnerId: "p1" }),
    source("s2", { amount: 4_000_000 }),
    source("s3", { amount: 1_000_000 }),
    source("s4", { direction: "OUT", purpose: "BANK_FEE", amount: 11_000 }),
    source("s5", { direction: "OUT", amount: 700_000 }),
    source("s6", { date: "2026-06-01" }),
  ],
  invoices: [
    invoice("i1", { partnerId: "p1" }),
    invoice("i2", { total: 2_000_000, open: 2_000_000 }),
    invoice("i3", { open: 500_000, elsewhere: 1_000_000 }),
    invoice("i4", { total: 1_000_000, open: 0 }),
    invoice("i5", { direction: "OUT", total: 700_000, open: 700_000 }),
    invoice("i6", { usable: false }),
    invoice("i7", { date: "2026-06-01" }),
  ],
  pairs: [
    {
      sourceId: "s2",
      invoiceId: "i3",
      amount: 1_500_000,
      note: "đợt 1",
      garage: null,
    },
    {
      sourceId: "s3",
      invoiceId: "i4",
      amount: 1_000_000,
      note: null,
      garage: { caseId: "c1", caseCode: "GR-PDV2608-0001" },
    },
  ],
  suggestions: [
    {
      sourceId: "s1",
      invoiceId: "i1",
      amount: 3_000_000,
      reasons: ["PARTNER"],
      strong: false,
    },
    {
      sourceId: "s5",
      invoiceId: "i5",
      amount: 700_000,
      reasons: ["AMOUNT", "INVOICE_NO"],
      strong: true,
    },
  ],
  partners: [
    { id: "p1", label: "Khách một" },
    { id: "p2", label: "Khách hai" },
  ],
  branches: [
    { id: "b1", label: "Chi nhánh A" },
    { id: "b2", label: "Chi nhánh B" },
  ],
  purposes: [
    {
      id: "BANK_FEE",
      label: "Phí ngân hàng",
      directions: ["OUT"],
      classification: "Kinh doanh",
      noInvoice: true,
    },
    {
      id: "SALES",
      label: "Thu bán hàng",
      directions: ["IN"],
      classification: "Kinh doanh",
      noInvoice: false,
    },
  ],
  draft: [],
  moved: [],
};
