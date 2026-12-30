import type { TFunction } from "i18next";
import type {
  FinancialTreeInvoice,
  FinancialTreeItem,
  FinancialTreeStatus,
} from "./FinancialTree.type";

const TOLERANCE = 1;

interface PoolInvoice {
  invoiceId?: string;
  sourceId?: string;
  invoiceNo: string;
  payer?: "KH" | "BH";
  partnerName?: string;
  isPending: boolean;
  left: number;
  used: boolean;
}

interface ReconcileOptions {
  direction: "REVENUE" | "COST";
  settlements: any[];
  invoices: any[];
  /** Phiếu còn phải thu, phải chi: hóa đơn chưa có tiền ghi "Chưa thu", "Chưa chi". */
  unpaid: boolean;
  payerOfInvoice?: (invoice: any) => "KH" | "BH";
  t: TFunction;
}

const toPool = (
  invoice: any,
  payerOf: ReconcileOptions["payerOfInvoice"],
): PoolInvoice => ({
  invoiceId: invoice.invoiceId || invoice.invoice?.id,
  sourceId: invoice.id || invoice.invoiceId,
  invoiceNo: invoice.invoiceNo || invoice.invoice?.invoiceNo || "---",
  payer: payerOf?.(invoice),
  partnerName: payerOf
    ? invoice.buyerName || invoice.invoice?.buyerName || invoice.partnerName
    : invoice.sellerName || invoice.invoice?.sellerName || invoice.partnerName,
  isPending: Boolean(invoice.isPending),
  left: Number(invoice.totalAmount || invoice.invoice?.totalAmount || 0),
  used: false,
});

/** Nút gỡ hóa đơn chỉ gắn vào lần hiện đầu tiên, dù một hóa đơn trải nhiều dòng tiền. */
function toRowInvoice(
  invoice: PoolInvoice,
  amount: number,
): FinancialTreeInvoice {
  const removable = !invoice.used;
  invoice.used = true;
  invoice.left -= amount;
  return {
    invoiceId: invoice.invoiceId,
    invoiceNo: invoice.invoiceNo,
    amount,
    inCase: true,
    isPending: invoice.isPending,
    sourceId: removable ? invoice.sourceId : undefined,
  };
}

/**
 * Các dòng con của bảng Phải thu, Phải trả: mỗi khoản tiền một dòng kèm sao kê và hóa đơn của nó; hóa đơn chưa có
 * tiền là dòng riêng. Hóa đơn chưa cấn với sao kê chỉ ghép khi khớp đúng số tiền, hoặc (bên thu) cùng người trả.
 */
export function buildReconciledItems({
  direction,
  settlements,
  invoices,
  unpaid,
  payerOfInvoice,
  t,
}: ReconcileOptions): FinancialTreeItem[] {
  const pool = invoices.map((invoice) => toPool(invoice, payerOfInvoice));
  const rows = settlements.map((source) => ({
    source,
    payer: (source.payer || source.payerType) === "BH" ? "BH" : "KH",
    open: Number(source.amount || 0),
    invoices: [] as FinancialTreeInvoice[],
    guessed: false,
  }));

  // 1. Hóa đơn mà sao kê đang cấn.
  for (const row of rows) {
    for (const netted of row.source.invoices || []) {
      const amount = Math.min(
        Number(netted.amount || 0),
        Number(row.source.amount || 0),
      );
      const linked = pool.find((p) => p.invoiceId === netted.id);
      if (netted.inCase && linked) {
        const taken = Math.min(amount, row.open, linked.left);
        if (taken <= 0) continue;
        row.invoices.push(toRowInvoice(linked, taken));
        row.open -= taken;
        continue;
      }
      row.invoices.push({
        invoiceId: netted.id,
        invoiceNo: netted.invoiceNo || "---",
        amount,
        inCase: Boolean(netted.inCase),
      });
      if (netted.inCase) row.open = Math.max(0, row.open - amount);
    }
  }

  // 2. Phần tiền chưa có hóa đơn: khớp đúng số tiền trước, rồi cùng người trả.
  const guess = (matches: (row: any, invoice: PoolInvoice) => boolean) => {
    for (const row of rows) {
      for (const invoice of pool) {
        if (row.open <= TOLERANCE || invoice.left <= TOLERANCE) continue;
        if (!matches(row, invoice)) continue;
        const taken = Math.min(row.open, invoice.left);
        const shown = row.invoices.find(
          (i) => i.invoiceId && i.invoiceId === invoice.invoiceId,
        );
        if (shown) {
          shown.amount += taken;
          invoice.left -= taken;
        } else {
          row.invoices.push(toRowInvoice(invoice, taken));
        }
        row.open -= taken;
        row.guessed = true;
      }
    }
  };
  guess((row, invoice) => Math.abs(row.open - invoice.left) <= TOLERANCE);
  if (direction === "REVENUE")
    guess((row, invoice) => row.payer === invoice.payer);

  const moneyItems = rows.map(({ source, payer, open, invoices, guessed }) => {
    const manual = source.sourceChannel === "OFF_SYSTEM_MANUAL";
    const cash =
      manual || String(source.paymentMethod || "").startsWith("Tiền mặt");
    const statuses: FinancialTreeStatus[] = [];
    if (!cash && !source.bankTransactionId) statuses.push("NO_STATEMENT");
    if (open > TOLERANCE) statuses.push("NO_INVOICE");
    if (guessed) statuses.push("NOT_NETTED");
    return {
      id: `set-${source.id}`,
      rowType: "CHILD_ITEM",
      direction,
      title:
        source.voucherCode ||
        (manual
          ? t("cases.financials.channelCash", "Tiền mặt ngoài")
          : t("cases.financials.onSystem", "Sao kê / Hệ thống")),
      subTitle: source.transDate,
      iconType: manual ? "CASH" : "BANK",
      amount: Number(source.amount || 0),
      payer: direction === "COST" ? "GARAGE" : payer,
      date: source.transDate,
      partnerName: source.partnerName || source.partner_name,
      note: source.note,
      isPending: Boolean(source.isPending),
      statement: source.bankTransactionId
        ? {
            id: source.bankTransactionId,
            code:
              source.referenceNumber ||
              t("cases.financials.openStatement", "Xem sao kê"),
          }
        : undefined,
      isCash: cash,
      invoices,
      statuses: statuses.length ? statuses : ["MATCHED"],
      sourceId: source.id,
      sourceType: "SETTLEMENT",
    } as FinancialTreeItem;
  });

  const waitingItems = pool
    .filter((invoice) => invoice.left > TOLERANCE)
    .map((invoice) => {
      const { left, payer, partnerName, isPending } = invoice;
      const id = invoice.sourceId || invoice.invoiceId;
      return {
        id: `inv-${id}`,
        rowType: "CHILD_ITEM",
        direction,
        title: "",
        iconType: "INVOICE",
        amount: left,
        payer: direction === "COST" ? undefined : payer,
        partnerName,
        isPending,
        isUnpaid: true,
        invoices: [toRowInvoice(invoice, left)],
        statuses: [unpaid ? "UNPAID" : "NOT_NETTED"],
      } as FinancialTreeItem;
    });

  return [...moneyItems, ...waitingItems];
}
