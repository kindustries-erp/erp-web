// API giả lập cho ảnh hướng dẫn quy trình Kế toán. Mọi tên, số, mã đều bịa; không có request nào tới API thật.
// Ví dụ đi suốt: bán cho Công ty ABC 11.000.000đ gồm VAT, khách chuyển 8.000.000đ, còn nợ 3.000.000đ.
export const SAMPLE_NOW = new Date("2027-01-15T09:00:00+07:00");
export const SAMPLE_USER = "ketoan@example.com";

const AT = "2027-01-05T02:00:00.000Z";
const BRANCH = "b-mau";
const BANK_ID = "bank-mau";
const CASH_ID = "cash-mau";
const ABC = { id: "p-abc", name: "Công ty ABC (mẫu)", tax: "0300000001" };
const SAO_MAI = { id: "p-sm", name: "Công ty Sao Mai (mẫu)", tax: "0300000002" };
const HAI_DANG = { id: "p-hd", name: "Công ty Hải Đăng (mẫu)", tax: "0300000004" };
const NCC = { id: "p-ncc", name: "Nhà cung cấp Minh Phát (mẫu)", tax: "0300000003" };
const US = { name: "Công ty của bạn (mẫu)", tax: "0300000009" };
const ADDRESS = "Số 1 Đường Mẫu, TP. Hồ Chí Minh";
const NET = 10_000_000, VAT = 1_000_000, TOTAL = 11_000_000, PAID = 8_000_000;

const page = (items, more = {}) => ({
  items, total: items.length, page: 1, pageSize: 50, totalPages: 1,
  pagination: { page: 1, pageSize: 50, total: items.length, totalPages: 1, next: null, previous: null },
  ...more,
});

const invoice = (id, no, direction, partner, net, description, paid, date = "2027-01-05") => {
  const out = direction === "OUT", vat = net / 10, seller = out ? US : partner, buyer = out ? partner : US;
  return {
    id, branchId: BRANCH, branchIds: [BRANCH], categoryId: null, invoiceNo: no, invoiceNoNormalized: no,
    serialNo: out ? "C27TAA" : "C27TMP", invoiceDate: date, direction, status: "CONFIRMED", source: "PORTAL",
    taxInvoiceStatus: 1, taxProcessStatus: 5, taxInvoiceType: "STANDARD", isValid: true,
    sellerName: seller.name, sellerTaxCode: seller.tax, sellerAddress: ADDRESS,
    buyerName: buyer.name, buyerTaxCode: buyer.tax, buyerAddress: ADDRESS, description,
    invoiceType: "1", preVatAmount: String(net), vatRate: "10", vatAmount: String(vat), discountAmount: "0",
    totalAmount: String(net + vat), postingStatus: "UNPOSTED", isDeleted: false, createdAt: AT, updatedAt: AT,
    items: [{ id: `${id}-1`, invoiceId: id, invoiceSubcategory: "NORMAL", description, unit: "Gói", quantity: "1", unitPrice: String(net), preVatAmount: String(net), vatRate: "10", vatAmount: String(vat), discountAmount: "0", totalAmount: String(net + vat), itemCode: "DV01", createdAt: AT, updatedAt: AT }],
    attachments: [], category: null, netOffAmount: String(paid), netOffReferences: "", netOffTransDate: "",
    netOffTransDesc: "", netOffRefAmount: 0, netOffDetails: [], attributes: {}, globalAttributes: {},
    customAttributes: {}, attributeValues: [],
  };
};
const invoices = (paid) => [
  invoice("inv-125", "125", "OUT", ABC, NET, "Dịch vụ bảo trì tháng 01", paid),
  invoice("inv-124", "124", "OUT", HAI_DANG, 4_000_000, "Dịch vụ tư vấn", 0, "2027-01-04"),
  invoice("inv-88", "88", "IN", NCC, 5_000_000, "Văn phòng phẩm quý 1", paid ? 5_500_000 : 0),
  invoice("inv-87", "87", "IN", SAO_MAI, 2_000_000, "Phí vận chuyển", 0, "2027-01-04"),
];
const invoiceTotals = (items) => {
  const sum = (k) => items.reduce((t, i) => t + Number(i[k]), 0);
  const [net, vat, all, off] = ["preVatAmount", "vatAmount", "totalAmount", "netOffAmount"].map(sum);
  return {
    grandTotalPreVat: net, grandTotalVat: vat, grandTotalDiscount: 0, grandTotalAmount: all, grandTotalNetOff: off, grandTotalRemaining: all - off,
    cumulativePreVat: net, cumulativeVat: vat, cumulativeDiscount: 0, cumulativeTotal: all, cumulativeNetOff: off, cumulativeRemaining: all - off,
  };
};

const ACC = (code, name) => ({ id: `acc-${code}`, code, name });
const voucher = (id, code, sourceType, type, partner, amount, description, netted) => {
  const cash = sourceType === "CASH", inflow = type === "RECEIPT";
  return {
    id, voucherCode: code, voucherType: type, status: "PAID", sourceType, transDate: "2027-01-06",
    transactedAt: "2027-01-06T03:15:00.000Z", amount, signedAmount: inflow ? amount : -amount,
    creditAmount: inflow ? amount : 0, debitAmount: inflow ? 0 : amount, balance: cash ? null : 58_000_000,
    description, referenceNumber: cash ? code : `FT27006${code.slice(-3)}`, seqNo: null, stt: null,
    bankAccountId: cash ? null : BANK_ID, cashBookId: cash ? CASH_ID : null,
    accountName: cash ? "Quỹ chính (mẫu)" : "Ngân hàng mẫu", bankCode: cash ? null : "NHM", accountNumber: cash ? null : "0000000001",
    branchId: BRANCH, branchIds: [BRANCH], partnerId: partner.id, partnerName: partner.name, partnerMasterName: partner.name,
    correspondentName: partner.name, correspondentAccount: null, correspondentBank: null, categoryId: null,
    hasInvoice: true, invoiceStatus: "HAS", cashflowClassification: "OPERATING",
    cashflowPurpose: inflow ? "CUSTOMER_PAYMENT" : "SUPPLIER_PAYMENT", paymentMethod: cash ? "CASH" : "TRANSFER", note: "",
    source: "IMPORT", importBatchId: null, createdAt: AT, invoices: [], linkedInvoices: [], linkedGarageVouchers: [],
    unnettedAmount: netted ? 0 : amount, netoffStatus: netted ? "FULL" : "NONE",
    suggestedAccounting: {
      debit: inflow ? ACC("112", "Tiền gửi ngân hàng") : ACC("331", "Phải trả người bán"),
      credit: inflow ? ACC("131", "Phải thu khách hàng") : ACC("112", "Tiền gửi ngân hàng"), vat: null, isFallback: false,
    },
  };
};
const vouchers = (netted) => [
  voucher("tx-in", "BNK-20270106-001", "BANK", "RECEIPT", ABC, PAID, "ABC thanh toan HD 125", netted),
  voucher("tx-out", "BNK-20270106-002", "BANK", "PAYMENT", NCC, 5_500_000, "Chuyen tien HD 88", netted),
  voucher("tx-cash", "CASH-20270106-001", "CASH", "PAYMENT", SAO_MAI, 2_200_000, "Chi phí vận chuyển", netted),
];
/** Hóa đơn mà từng dòng tiền cấn vào. */
const MATCH = {
  "tx-in": { invoiceId: "inv-125", code: "125-C27TAA", partner: ABC, remaining: TOTAL, proposed: PAID },
  "tx-out": { invoiceId: "inv-88", code: "88-C27TMP", partner: NCC, remaining: 5_500_000, proposed: 5_500_000 },
  "tx-cash": { invoiceId: "inv-87", code: "87-C27TMP", partner: SAO_MAI, remaining: 2_200_000, proposed: 2_200_000 },
};

const debt = (partner, total, paid) => ({
  taxCode: partner.tax, partnerName: partner.name, address: ADDRESS, invoiceCount: 1, totalAmount: total, paidAmount: paid,
  balanceAmount: total - paid, unallocatedAmount: 0, netBalanceAmount: total - paid, maxAgingDays: 10, weightedAgingDays: 10,
  latestInvoiceDate: "2027-01-05", aging0To30: total - paid, aging31To60: 0, aging61To90: 0, agingOver90: 0,
  count0To30: 1, count31To60: 0, count61To90: 0, countOver90: 0,
});
const debts = (type) =>
  type === "CUSTOMER"
    ? [debt(HAI_DANG, 4_400_000, 0), debt(ABC, TOTAL, PAID)]
    : [debt(SAO_MAI, 2_200_000, 0)];
const debtSummary = (items) => {
  const sum = (k) => items.reduce((t, i) => t + i[k], 0);
  const [total, paid, left] = ["totalAmount", "paidAmount", "balanceAmount"].map(sum);
  return {
    totalPartners: items.length, totalInvoiceCount: items.length, grandTotalAmount: total, grandTotalPaid: paid, grandTotalBalance: left,
    grandTotalUnallocated: 0, grandTotalNetBalance: left, grandTotalAging0To30: left, grandTotalAging31To60: 0, grandTotalAging61To90: 0, grandTotalAgingOver90: 0,
    cumulativeTotalAmount: total, cumulativePaidAmount: paid, cumulativeBalanceAmount: left, cumulativeInvoiceCount: items.length, cumulativePartnersCount: items.length,
    cumulativeAging0To30: left, cumulativeAging31To60: 0, cumulativeAging61To90: 0, cumulativeAgingOver90: 0,
  };
};
const debtInvoices = (tax) =>
  invoices(PAID).filter((i) => i.buyerTaxCode === tax || i.sellerTaxCode === tax).map((i) => ({
    ...i, preVatAmount: +i.preVatAmount, vatAmount: +i.vatAmount, totalAmount: +i.totalAmount,
    paidAmount: +i.netOffAmount, balanceAmount: i.totalAmount - i.netOffAmount, agingDays: 10,
  })).filter((i) => i.balanceAmount > 0);

const line = (id, code, name, debit, credit) => ({ id, accountId: `acc-${code}`, accountCode: code, accountName: name, branchId: BRANCH, invoiceFlag: 1, debit, credit, description: "Dịch vụ bảo trì tháng 01" });
const entry = (id, status, description, subject, amount, source, lines) => ({
  id, entryNo: status === "POSTED" ? "NKC-2701-0001" : null, sourceType: source, sourceId: `${id}-src`, status, origin: "AUTO",
  manuallyEdited: false, isStale: false, entryDate: "2027-01-05", documentDate: "2027-01-05", description, subjectName: subject,
  reference: id === "je-125" ? "125-C27TAA" : "88-C27TMP", totalAmount: amount, invoiceFlag: 1, branchIds: [BRANCH], warnings: [], statusReason: null,
  approvedAt: null, createdAt: AT, updatedAt: AT, lines, siblings: [], sibling: null,
});
const entries = () => [
  entry("je-125", "PENDING", "125-C27TAA_Dịch vụ bảo trì tháng 01", ABC.name, TOTAL, "INVOICE", [
    line("l1", "131", "Phải thu của khách hàng", TOTAL, 0),
    line("l2", "511", "Doanh thu bán hàng và cung cấp dịch vụ", 0, NET),
    line("l3", "3331", "Thuế GTGT phải nộp", 0, VAT),
  ]),
  entry("je-88", "PENDING", "88-C27TMP_Văn phòng phẩm quý 1", NCC.name, 5_500_000, "INVOICE", [
    line("l4", "642", "Chi phí quản lý kinh doanh", 5_000_000, 0),
    line("l5", "1331", "Thuế GTGT được khấu trừ", 500_000, 0),
    line("l6", "331", "Phải trả cho người bán", 0, 5_500_000),
  ]),
];

const tb = (code, name, type, debit, credit) => ({
  accountCode: code, accountName: name, accountType: type, openingDebit: 0, openingCredit: 0, debit, credit,
  closingDebit: Math.max(debit - credit, 0), closingCredit: Math.max(credit - debit, 0), children: [],
});
const trialBalance = () => {
  const lines = [
    tb("112", "Tiền gửi ngân hàng", "ASSET", PAID, 5_500_000),
    tb("131", "Phải thu của khách hàng", "ASSET", TOTAL, PAID),
    tb("133", "Thuế GTGT được khấu trừ", "ASSET", 500_000, 0),
    tb("331", "Phải trả cho người bán", "LIABILITY", 5_500_000, 5_500_000),
    tb("333", "Thuế và các khoản phải nộp Nhà nước", "LIABILITY", 0, VAT),
    tb("511", "Doanh thu bán hàng và cung cấp dịch vụ", "REVENUE", 0, NET),
    tb("642", "Chi phí quản lý kinh doanh", "EXPENSE", 5_000_000, 0),
  ];
  const sum = (k) => lines.reduce((t, l) => t + l[k], 0);
  return {
    dateFrom: "2027-01-01", dateTo: "2027-12-31", scope: { branchId: null, book: "FINANCIAL", includePending: false }, notes: ["SOURCE_POSTED"], lines,
    totals: Object.fromEntries(["openingDebit", "openingCredit", "debit", "credit", "closingDebit", "closingCredit"].map((k) => [k, sum(k)])), balanced: true,
  };
};
const b02 = () => {
  const row = (code, label, value, kind = "line") => ({ code, kind, label, source: [], months: [value, ...Array(11).fill(0)], total: value });
  return {
    form: "B02-DNN", regime: "TT133", year: 2027, scope: { branchId: null, book: "FINANCIAL", includePending: false }, notes: ["SOURCE_POSTED"],
    rows: [
      row("01", "Doanh thu bán hàng và cung cấp dịch vụ", NET), row("02", "Các khoản giảm trừ doanh thu", 0),
      row("10", "Doanh thu thuần về bán hàng và cung cấp dịch vụ", NET, "total"), row("11", "Giá vốn hàng bán", 0),
      row("20", "Lợi nhuận gộp về bán hàng và cung cấp dịch vụ", NET, "total"), row("24", "Chi phí quản lý kinh doanh", 5_000_000),
      row("30", "Lợi nhuận thuần từ hoạt động kinh doanh", 5_000_000, "total"), row("50", "Tổng lợi nhuận kế toán trước thuế", 5_000_000, "total"),
    ],
  };
};
const importRow = (key, rowNumber, credit, debit, balance, description, reference, partner) => ({
  key, fileIndex: 0, rowNumber, status: "NEW", transactedAt: "2027-01-06T03:15:00.000Z", transDate: "2027-01-06", referenceNumber: reference,
  creditAmount: credit, debitAmount: debit, balance, description, correspondentName: partner.name, countsInClosing: true, changes: [], suspectOf: null,
});
const importPreview = () => ({
  files: [{ fileName: "sao-ke-mau.xlsx", format: "MẪU", rowCount: 2 }],
  rows: [
    importRow("r1", 2, PAID, 0, 63_500_000, "ABC thanh toan HD 125", "FT27006001", ABC),
    importRow("r2", 3, 0, 5_500_000, 58_000_000, "Chuyen tien HD 88", "FT27006002", NCC),
  ],
  issues: [],
  summary: { newCount: 2, updateCount: 0, duplicateCount: 0, suspectCount: 0, emptyCount: 0, errorCount: 0, newCredit: PAID, newDebit: 5_500_000 },
  balanceCheck: { breaks: [], fileClosing: 58_000_000, closingAt: "2027-01-06T03:15:00.000Z", computedClosing: 58_000_000 },
  gapsAfter: { status: "COMPLETE", gaps: [] },
});
const cashBook = { id: CASH_ID, branchId: BRANCH, branchName: "Chi nhánh mẫu", name: "Quỹ chính (mẫu)", cashBookName: "Quỹ chính (mẫu)", code: "QUY01", currency: "VND", isActive: true, createdAt: AT, openingBalance: 20_000_000, currentBalance: 17_800_000, totalCredit: 0, totalDebit: 2_200_000, netChange: -2_200_000 };
const bankAccount = { id: BANK_ID, branchId: BRANCH, branchName: "Chi nhánh mẫu", accountingAccountId: "acc-112", bookType: "FINANCIAL", bankCode: "NHM", bankName: "Ngân hàng mẫu", accountNumber: "0000000001", accountName: US.name, currency: "VND", isActive: true, createdAt: AT, periodDate: "2027-01-01", openingBalance: 55_500_000, totalCredit: PAID, totalDebit: 5_500_000, lastUploadDate: AT, lastStatementDate: AT, netChange: 2_500_000, currentBalance: 58_000_000 };

/** Trả về `{ status?, body }`, hoặc `undefined` khi chưa khai báo đường dẫn. `netted`: tiền đã cấn hay chưa. */
export function sampleResponse({ method, path, query, netted }) {
  const has = (end) => path.endsWith(end);
  const at = (re) => path.match(re);
  let m;
  if (has("/app/config")) return { body: { appEnv: "greenway-production", appName: "ERP", version: "1" } };
  if (has("/company-profile-management")) return { body: { data: { id: "c", companyName: US.name, taxCode: US.tax, address: ADDRESS, extraData: {}, accountingRegime: "TT133" } } };
  if (has("/branches")) return { body: page([{ id: BRANCH, code: "MAU", name: "Chi nhánh mẫu", branchNo: "01", unitKeys: [] }]) };
  if (has("/approvals-inbox/count")) return { body: { total: 2, byType: { JOURNAL_ENTRY: 2 }, types: ["JOURNAL_ENTRY"] } };
  if (/entity-tags\/list|global-attribute-defs|purpose-accounts$/.test(path)) return { body: [] };
  if (/module-config\/values\//.test(path)) return { body: {} };
  if (has("/chart-of-accounts-management/options")) return { body: page([]) };
  if (has("/sys-tags")) return { body: [] };
  if (has("/portal/progress")) return { body: { status: "idle", logs: [], percent: 0 } };
  if (has("/portal/token")) return { body: { hasToken: true, hasCookies: true, username: US.tax, hasPassword: false } };
  if (has("/module-config/categories")) return { body: [["SERVICE", "Doanh thu dịch vụ"], ["OFFICE", "Chi phí văn phòng"]].map(([code, name]) => ({ id: code, moduleKey: "INVOICE", code, name, nameEn: name, isActive: true, isDeleted: false, attributeDefs: [] })) };
  if (has("/erp-invoices")) {
    const items = invoices(netted ? PAID : 0).filter((i) => i.direction === (query.get("direction") ?? "OUT"));
    return { body: page(items, { totals: invoiceTotals(items) }) };
  }
  if (has("/erp-invoices/debts")) { const items = debts(query.get("partner_type")); return { body: page(items, { summary: debtSummary(items) }) }; }
  if ((m = at(/\/erp-invoices\/debts\/([^/]+)\/invoices$/))) return { body: debtInvoices(m[1]) };
  if (at(/\/dashboard\/partners\/[^/]+\/stats$/)) return { body: { cashTrend: [{ label: "01/2027", cashIn: PAID, cashOut: 0 }] } };
  if ((m = at(/\/erp-invoices\/(inv-\d+)$/))) return { body: invoices(netted ? PAID : 0).find((i) => i.id === m[1]) };
  if (has("/bank-accounts")) return { body: [bankAccount] };
  if (has("/cash-books")) return { body: [cashBook] };
  if (has("/cashflow-vouchers-management/stats")) return { body: { total: 3, groups: { sourceCount: { BANK: 2, CASH: 1 }, sourceCashIn: { BANK: PAID, CASH: 0 }, sourceCashOut: { BANK: 5_500_000, CASH: 2_200_000 } }, metrics: { totalCashIn: PAID, totalCashOut: 7_700_000, netCashFlow: 300_000 } } };
  if (has("/cashflow-vouchers-management/import/preview")) return { body: importPreview() };
  if (has("/cashflow-vouchers-management/import/gaps")) return { body: { status: "COMPLETE", gaps: [] } };
  if (has("/cashflow-vouchers-management")) {
    const items = vouchers(netted).filter((v) => !query.get("sourceType") || v.sourceType === query.get("sourceType"));
    const total = items.reduce((t, v) => t + v.signedAmount, 0);
    return { body: page(items, { summaries: { signedAmount: { total, pageSubtotal: total, cumulative: total } } }) };
  }
  if ((m = at(/\/cashflow-vouchers-management\/(tx-\w+)$/))) return { body: vouchers(netted).find((v) => v.id === m[1]) };
  if ((m = at(/\/netoff-flow-finance\/sources\/(tx-\w+)(\/\w+)?$/))) {
    const v = vouchers(netted).find((x) => x.id === m[1]), hit = MATCH[m[1]];
    if (m[2] === "/partner") return { body: page(netted ? [] : [{ invoiceId: hit.invoiceId, code: hit.code, remaining: hit.remaining, proposed: hit.proposed }], { extraData: { partner: { id: hit.partner.id, name: hit.partner.name, taxCode: hit.partner.tax }, openTotal: hit.remaining - (netted ? hit.proposed : 0), openCount: 1, unallocated: null, otherPartnerCodes: [] } }) };
    if (m[2] === "/suggestions") return { body: page([{ invoiceId: hit.invoiceId, code: hit.code, issueDate: "2027-01-05", partnerName: hit.partner.name, remaining: hit.remaining, reasons: ["PARTNER", "INVOICE_NO_IN_DESCRIPTION"] }]) };
    if (m[2] === "/history") return { body: page([]) };
    const used = netted ? v.amount : 0;
    return { body: page([], { source: { id: v.id, code: v.voucherCode, direction: v.voucherType === "RECEIPT" ? "IN" : "OUT", amount: v.amount, used, remaining: v.amount - used, blockedReason: null, journalPosted: false } }) };
  }
  if (has("/journal-entries-finance")) {
    const items = entries();
    return { body: page(items, { summaries: { totalAmount: { total: 16_500_000, pageSubtotal: 16_500_000, cumulative: 16_500_000 } } }) };
  }
  if ((m = at(/\/journal-entries-finance\/(je-\d+)$/))) { const body = entries().find((e) => e.id === m[1]); return { body: { ...body, data: body } }; }
  if (has("/trial-balance")) return { body: { data: trialBalance() } };
  if (has("/financial-statements-finance/b02")) return { body: { data: b02() } };
  if (has("/business-partners/options")) return { body: page([ABC, HAI_DANG, SAO_MAI, NCC].map((p) => ({ id: p.id, name: p.name, taxCode: p.tax, code: p.id }))) };
  if (/user-preferences|table-preferences|notifications-inbox|attachments|posting-rules-finance|banks-management|erp-invoices\/items/.test(path)) return { body: page([], { data: [], unreadCount: 0 }) };
  return undefined;
}
