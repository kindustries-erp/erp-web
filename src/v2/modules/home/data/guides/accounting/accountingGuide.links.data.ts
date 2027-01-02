import { V2ErpAction, V2ErpResource } from "@/v2/shared/types/v2-rbac";
import type { GuideStepSource } from "../guide.type";

/** Trang, nút và thư mục code dùng chung giữa các lưu đồ Kế toán. */
const INVOICES = { id: "erp-invoices", v2Id: "invoices-finance" };
const INVOICE_WATCH = {
  web: ["src/modules/erp-invoices-core", "src/v2/core/invoices"],
  api: ["src/erp-invoices-core"],
};
const CASHFLOW_WATCH = {
  web: [
    "src/v2/modules/cashflow-vouchers-management",
    "src/v2/core/cashflow-vouchers",
  ],
  api: ["src/v2/modules/cashflow-vouchers-management"],
};
const NETOFF_WATCH = {
  web: [...CASHFLOW_WATCH.web, "src/v2/core/netoff"],
  api: [...CASHFLOW_WATCH.api, "src/v2/modules/netoff-flow-finance"],
};
const JOURNAL_WATCH = {
  web: [
    "src/v2/modules/journal-entries-finance",
    "src/v2/core/journal-entries",
  ],
  api: [
    "src/v2/modules/journal-entries-finance",
    "src/v2/modules/posting-flow-finance",
    "src/v2/core/flows/posting",
  ],
};
const CASHFLOW = "v2.cashflowManagement";
const JOURNAL = "v2.journalEntries";

const isOut = (direction: "in" | "out") => direction === "out";

/** Lấy hóa đơn từ Tổng cục Thuế. */
export const syncInvoices = (direction: "in" | "out"): GuideStepSource => ({
  card: { ...INVOICES, tab: direction },
  labels: {
    tab: isOut(direction) ? "invoices:outbound" : "invoices:inbound",
    sync: "invoices:syncInvoices",
    source: "v2.financeInvoiceSync.source.gdt",
    file: "v2.financeInvoiceSync.source.xml",
    period: "v2.financeInvoiceSync.period.label",
    start: "v2.financeInvoiceSync.gdt.sync",
  },
  shots: [
    { id: "list", marks: ["tab", "sync"] },
    { id: "sync", marks: ["source", "period", "start"] },
  ],
  watch: INVOICE_WATCH,
});

/** Gán phân loại cho hóa đơn bán ra: phải vào chế độ sửa rồi lưu. */
export const classifySalesInvoice: GuideStepSource = {
  card: { ...INVOICES, tab: "out" },
  labels: {
    view: "v2.invoices.columns.viewDetail",
    edit: "invoices:actionEdit",
    category: "invoices:invoiceTypeOut",
    save: "invoices:actionSaveChange",
  },
  shots: [
    { id: "open", marks: ["view"] },
    { id: "edit", marks: ["edit"] },
    { id: "category", marks: ["category", "save"] },
  ],
  watch: INVOICE_WATCH,
};

/** Gán phân loại cho hóa đơn mua vào: chọn xong là lưu luôn. */
export const classifyPurchaseInvoice: GuideStepSource = {
  card: { ...INVOICES, tab: "in" },
  labels: {
    view: "v2.invoices.columns.viewDetail",
    category: "invoices:invoiceTypeIn",
  },
  shots: [
    { id: "open", marks: ["view"] },
    { id: "category", marks: ["category"] },
  ],
  watch: INVOICE_WATCH,
};

/** Mở một dòng tiền và cấn vào hóa đơn. */
export const netoffCashflow = (tab: "bank" | "cash"): GuideStepSource => ({
  card: { id: "cashflow-management", tab },
  labels: {
    tab: `${CASHFLOW}.tabs.${tab.toUpperCase()}`,
    view: `${CASHFLOW}.rowActions.viewDetail`,
    distribute: "v2.netoff.partner.autoDistribute",
    submit: "v2.netoff.submit",
    candidates: "v2.netoff.candidates",
  },
  shots: [
    { id: "list", marks: ["tab", "view"] },
    { id: "distribute", marks: ["distribute"] },
    { id: "submit", marks: ["amount", "submit"] },
  ],
  watch: NETOFF_WATCH,
});

/** Nhập file sao kê của ngân hàng. */
export const importStatement: GuideStepSource = {
  card: { id: "cashflow-management", tab: "bank" },
  labels: {
    tab: `${CASHFLOW}.tabs.BANK`,
    create: `${CASHFLOW}.manual.create`,
    import: `${CASHFLOW}.import.create`,
    account: `${CASHFLOW}.import.account.BANK`,
    files: `${CASHFLOW}.import.files`,
    check: `${CASHFLOW}.import.check`,
  },
  shots: [
    { id: "menu", marks: ["tab", "import"] },
    { id: "file", marks: ["account", "files", "check"] },
    { id: "confirm", marks: ["confirm"] },
  ],
  watch: CASHFLOW_WATCH,
};

/** Ghi phiếu thu, chi tiền mặt. */
export const createCashVoucher: GuideStepSource = {
  card: { id: "cashflow-management", tab: "cash" },
  labels: {
    tab: `${CASHFLOW}.tabs.CASH`,
    create: `${CASHFLOW}.manual.create`,
    receipt: `${CASHFLOW}.voucherForm.directions.IN`,
    payment: `${CASHFLOW}.voucherForm.directions.OUT`,
    amount: `${CASHFLOW}.voucherForm.amount`,
    account: `${CASHFLOW}.voucherForm.account.CASH`,
    save: `${CASHFLOW}.form.save`,
  },
  shots: [
    { id: "list", marks: ["tab", "create"] },
    { id: "form", marks: ["payment", "amount", "account"] },
    { id: "save", marks: ["save"] },
  ],
  watch: CASHFLOW_WATCH,
};

/** Gán mục đích và chi nhánh cho dòng tiền. */
export const classifyCashflow: GuideStepSource = {
  card: { id: "cashflow-management", tab: "bank" },
  labels: {
    view: `${CASHFLOW}.rowActions.viewDetail`,
    edit: `${CASHFLOW}.drawer.edit`,
    purpose: `${CASHFLOW}.columns.purpose`,
    branch: `${CASHFLOW}.columns.branches`,
    save: `${CASHFLOW}.form.save`,
  },
  shots: [
    { id: "open", marks: ["edit"] },
    { id: "form", marks: ["purpose", "branch"] },
    { id: "save", marks: ["save"] },
  ],
  watch: CASHFLOW_WATCH,
};

/** Xem đối tượng còn nợ bao nhiêu. */
export const viewDebts = (
  side: "customers" | "suppliers",
): GuideStepSource => ({
  card: { id: "invoice-debts", tab: side },
  labels: { tab: `debts:tabs.${side}` },
  shots: [
    { id: "list", marks: ["tab", "partner"] },
    { id: "detail", marks: [null] },
  ],
  watch: {
    web: ["src/modules/accounting"],
    api: ["src/erp-invoices-core"],
  },
});

export const createJournal: GuideStepSource = {
  card: { id: "journal-entries-finance", tab: "pending" },
  labels: {
    create: `${JOURNAL}.create`,
    source: `${JOURNAL}.sync.source`,
    range: `${JOURNAL}.sync.range`,
    run: `${JOURNAL}.sync.run`,
  },
  shots: [
    { id: "list", marks: ["create"] },
    { id: "form", marks: ["source", "range", "run"] },
  ],
  watch: JOURNAL_WATCH,
};

export const checkJournal: GuideStepSource = {
  card: { id: "journal-entries-finance", tab: "pending" },
  labels: {
    tab: `${JOURNAL}.tabs.pending`,
    view: `${JOURNAL}.actions.view`,
    diagram: `${JOURNAL}.tDiagram.title`,
  },
  shots: [
    { id: "list", marks: ["tab", "view"] },
    { id: "diagram", marks: ["diagram"] },
  ],
  watch: JOURNAL_WATCH,
};

const APPROVE_JOURNAL = {
  collection: V2ErpResource.JOURNAL_ENTRIES,
  action: V2ErpAction.APPROVE,
};

export const approveJournal: GuideStepSource = {
  card: { id: "journal-entries-finance", tab: "pending" },
  permission: APPROVE_JOURNAL,
  labels: {
    approve: `${JOURNAL}.actions.approve`,
    posted: `${JOURNAL}.tabs.posted`,
  },
  shots: [
    { id: "button", marks: ["approve"] },
    { id: "confirm", marks: ["approve"] },
  ],
  watch: JOURNAL_WATCH,
};

export const fixJournal: GuideStepSource = {
  card: { id: "journal-entries-finance", tab: "pending" },
  labels: {
    reject: `${JOURNAL}.actions.reject`,
    remove: `${JOURNAL}.actions.remove`,
    create: `${JOURNAL}.create`,
  },
  shots: [{ id: "buttons", marks: ["remove", null, null] }],
  watch: JOURNAL_WATCH,
};

export const viewStatements: GuideStepSource = {
  card: { id: "financial-statements-finance", tab: "trial-balance" },
  labels: {
    trialBalance: "v2.financialStatements.tabs.trialBalance",
    b02: "v2.financialStatements.tabs.b02",
    b01: "v2.financialStatements.tabs.b01",
    b03: "v2.financialStatements.tabs.b03",
  },
  shots: [
    { id: "trial-balance", marks: ["trialBalance"] },
    { id: "b02", marks: ["b02"] },
  ],
  watch: {
    web: [
      "src/v2/modules/financial-statements-finance",
      "src/v2/core/financial-statements",
    ],
    api: ["src/v2/modules/financial-statements-finance"],
  },
};
