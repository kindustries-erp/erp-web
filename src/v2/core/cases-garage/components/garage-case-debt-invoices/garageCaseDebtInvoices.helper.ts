import type {
  GarageDebtInvoiceCandidate,
  GarageDebtInvoiceStatus,
} from "./garageCaseDebtInvoices.type";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const KEY = "v2.garageCaseDebtInvoices";

export const formatDebtInvoiceMoney = (value: number): string =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export const formatDebtInvoiceDate = (value: string | null): string =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";

export function garageDebtInvoicePartyLabel(
  line: {
    partyType: string;
    partyName: string | null;
    status: GarageDebtInvoiceStatus;
  },
  t: Translate,
): string {
  if (line.status === "STOCK") return t(`${KEY}.party.STOCK`);
  const type = t(`${KEY}.party.${line.partyType}`);
  return line.partyName ? `${type}: ${line.partyName}` : type;
}

/** Hóa đơn đang chọn trong hộp cấn: id hóa đơn → hóa đơn và số tiền nhập (`null` là ô trống). */
export type GarageDebtInvoiceDraft = Record<
  string,
  { invoice: GarageDebtInvoiceCandidate; amount: number | null }
>;

const cents = (value: number) => Math.round(value * 100);

export const draftTotal = (draft: GarageDebtInvoiceDraft): number =>
  Object.values(draft).reduce((sum, d) => sum + cents(d.amount ?? 0), 0) / 100;

/** Chọn hoặc bỏ một hóa đơn. Chọn thì điền sẵn phần nhỏ hơn giữa số hóa đơn còn và số khoản còn thiếu. */
export function toggleDraftInvoice(
  draft: GarageDebtInvoiceDraft,
  invoice: GarageDebtInvoiceCandidate,
  missingAmount: number,
): GarageDebtInvoiceDraft {
  const { [invoice.invoiceId]: current, ...rest } = draft;
  if (current) return rest;
  const open = Math.max(0, cents(missingAmount) - cents(draftTotal(draft)));
  const amount = Math.min(cents(invoice.remaining), open) / 100;
  return {
    ...draft,
    [invoice.invoiceId]: { invoice, amount: amount || null },
  };
}

/** Câu báo lỗi của lựa chọn hiện tại; `null` là cấn được. Chưa chọn gì thì không báo, chỉ khóa nút. */
export function draftError(
  draft: GarageDebtInvoiceDraft,
  missingAmount: number,
  t: Translate,
): string | null {
  const rows = Object.values(draft);
  const over = rows.find(
    (r) => cents(r.amount ?? 0) > cents(r.invoice.remaining),
  );
  if (over) {
    return t(`${KEY}.pick.overInvoice`, {
      code: over.invoice.code,
      amount: formatDebtInvoiceMoney(over.invoice.remaining),
    });
  }
  const excess = cents(draftTotal(draft)) - cents(missingAmount);
  if (excess > 0) {
    return t(`${KEY}.pick.overDebt`, {
      amount: formatDebtInvoiceMoney(excess / 100),
    });
  }
  return rows.some((r) => !r.amount) ? t(`${KEY}.pick.amountRequired`) : null;
}
