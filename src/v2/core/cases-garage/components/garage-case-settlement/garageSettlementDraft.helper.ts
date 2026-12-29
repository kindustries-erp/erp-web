import {
  draftError as invoiceDraftError,
  formatDebtInvoiceMoney as money,
  type GarageDebtInvoiceDraft,
} from "../garage-case-debt-invoices";
import type {
  GarageSettlementLine,
  GarageSettlementPayment,
  GarageSettlementPermissions,
  GarageSettlementStatement,
  GarageSettlementVoucher,
  GarageSettleRequest,
} from "./garageCaseSettlement.type";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const KEY = "v2.garageCaseSettlement.error";

/** Tiền từ đâu. `VOUCHER`: gắn sao kê vào phiếu đã có. `NONE`: chỉ cấn hóa đơn. */
export type GarageSettlementSource =
  | { kind: "STATEMENT" }
  | { kind: "CASH" }
  | { kind: "VOUCHER"; voucher: GarageSettlementVoucher }
  | { kind: "NONE" };

export interface GarageSettlementDraft {
  source: GarageSettlementSource;
  statement: GarageSettlementStatement | null;
  amount: number | null;
  transDate: string | null;
  invoices: GarageDebtInvoiceDraft;
  /** Khoản còn thiếu phần cấn và người dùng cấn được: không chọn gì thêm vẫn lưu được. */
  netting: boolean;
}

export const sourceKey = (source: GarageSettlementSource): string =>
  source.kind === "VOUCHER" ? `VOUCHER:${source.voucher.id}` : source.kind;

/** Các nguồn tiền chọn được theo việc còn thiếu và quyền; nguồn đầu là mặc định. */
export function settlementSources(
  line: GarageSettlementLine,
  can: GarageSettlementPermissions,
): GarageSettlementSource[] {
  const has = (todo: GarageSettlementLine["todo"][number]) =>
    line.todo.includes(todo);
  const sources: GarageSettlementSource[] = [];
  if (has("PAY") && can.pay) {
    sources.push({ kind: "STATEMENT" }, { kind: "CASH" });
  }
  if (has("STATEMENT") && can.statement) {
    for (const voucher of line.vouchers) {
      if (voucher.needsStatement) sources.push({ kind: "VOUCHER", voucher });
    }
  }
  if (!sources.length || (has("PAY") && can.pay && canPickInvoice(line, can))) {
    sources.push({ kind: "NONE" });
  }
  return sources;
}

export const canPickInvoice = (
  line: GarageSettlementLine,
  can: GarageSettlementPermissions,
): boolean => can.invoice && line.todo.includes("INVOICE");

/** Mở ra điền sẵn: đủ số còn nợ, và hóa đơn đã gắn vào phiếu khớp đúng khoản. */
export function createSettlementDraft(
  line: GarageSettlementLine,
  can: GarageSettlementPermissions,
  today: string,
): GarageSettlementDraft {
  const invoices: GarageDebtInvoiceDraft = {};
  if (canPickInvoice(line, can)) {
    for (const waiting of line.waitingInvoices) {
      invoices[waiting.invoiceId] = {
        amount: waiting.amount,
        invoice: {
          ...waiting,
          taxCode: null,
          totalAmount: waiting.amount,
          remaining: waiting.amount,
          linkedToCase: true,
        },
      };
    }
  }
  return {
    source: settlementSources(line, can)[0],
    statement: null,
    amount: line.outstanding,
    transDate: today,
    invoices,
    netting: line.todo.includes("NETTING") && can.net,
  };
}

/** Số tiền điền sẵn khi chọn dòng sao kê: phần nhỏ hơn giữa số còn nợ và số dòng còn lại. */
export const amountForStatement = (
  line: GarageSettlementLine,
  statement: GarageSettlementStatement,
): number => Math.min(line.outstanding, statement.remainingAmount);

/** Chỉ còn việc cấn sao kê với hóa đơn đã có, không chọn thêm tiền hay hóa đơn. */
export const isNettingOnly = (draft: GarageSettlementDraft): boolean =>
  draft.netting && draft.source.kind === "NONE" && !hasInvoices(draft);

const hasInvoices = (draft: GarageSettlementDraft) =>
  Object.keys(draft.invoices).length > 0;

function payError(
  { source, statement, amount, transDate }: GarageSettlementDraft,
  line: GarageSettlementLine,
  t: Translate,
): string | null {
  if (source.kind !== "STATEMENT" && source.kind !== "CASH") return null;
  if (source.kind === "STATEMENT" && !statement) return t(`${KEY}.statement`);
  if (source.kind === "CASH" && !transDate) return t(`${KEY}.date`);
  if (!amount) return t(`${KEY}.amount`);
  if (amount > line.outstanding) {
    return t(`${KEY}.overDebt`, { amount: money(line.outstanding) });
  }
  return source.kind === "STATEMENT" && amount > statement!.remainingAmount
    ? t(`${KEY}.overStatement`, {
        code: statement!.voucherCode,
        amount: money(statement!.remainingAmount),
      })
    : null;
}

/** Câu lỗi của lựa chọn hiện tại; `null` là gửi chạy thử được. */
export function settlementDraftError(
  draft: GarageSettlementDraft,
  line: GarageSettlementLine,
  t: Translate,
): string | null {
  const { kind } = draft.source;
  const pays = kind === "STATEMENT" || kind === "CASH";
  const links = kind === "VOUCHER" && !!draft.statement;
  if (isNettingOnly(draft)) return null;
  if (!pays && !links && !hasInvoices(draft)) return t(`${KEY}.nothing`);
  return (
    payError(draft, line, t) ??
    invoiceDraftError(draft.invoices, line.missingInvoice, t)
  );
}

function paymentOf({
  source,
  statement,
  amount,
  transDate,
}: GarageSettlementDraft): GarageSettlementPayment | undefined {
  switch (source.kind) {
    case "STATEMENT":
      return {
        kind: "STATEMENT",
        statementId: statement!.id,
        amount: amount!,
      };
    case "CASH":
      return { kind: "CASH", amount: amount!, transDate: transDate! };
    case "VOUCHER":
      return statement
        ? {
            kind: "VOUCHER",
            voucherId: source.voucher.id,
            statementId: statement.id,
          }
        : undefined;
    default:
      return undefined;
  }
}

/** Chỉ gọi khi `settlementDraftError` là `null`. */
export function toSettleRequest(
  draft: GarageSettlementDraft,
  debtId: string,
): GarageSettleRequest {
  const payment = paymentOf(draft);
  return {
    debtId,
    ...(payment ? { payment } : {}),
    invoices: Object.values(draft.invoices).map(({ invoice, amount }) => ({
      invoiceId: invoice.invoiceId,
      amount: amount ?? 0,
    })),
    ...(isNettingOnly(draft) ? { netting: true as const } : {}),
  };
}
