import type {
  InvoiceMatchBasis,
  InvoiceMatchInvoice,
  InvoiceMatchPair,
  InvoiceMatchSuggestion,
} from "@/v2/core/invoices";

/** Đủ chắc để chọn sẵn; nhóm cùng số tiền phải tự kế toán chọn. */
const PRESELECTED: readonly InvoiceMatchBasis[] = ["REFERENCE", "UNIQUE"];

/** Lựa chọn của kế toán đè lên gợi ý, theo id hóa đơn điều chỉnh. */
export interface MatchChoices {
  selected: Record<string, boolean>;
  originals: Record<string, InvoiceMatchInvoice>;
}

export const EMPTY_CHOICES: MatchChoices = { selected: {}, originals: {} };

export interface MatchRow extends InvoiceMatchSuggestion {
  id: string;
  selected: boolean;
}

/** Gợi ý của server kèm lựa chọn của kế toán; `focusId` đưa một hóa đơn lên đầu. */
export function buildMatchRows(
  suggestions: InvoiceMatchSuggestion[],
  { selected, originals }: MatchChoices,
  focusId?: string,
): MatchRow[] {
  const rows = suggestions.map((item): MatchRow => {
    const { id } = item.adjusting;
    const chosen = originals[id];
    const original = chosen ?? item.original;
    const basis = chosen ? "MANUAL" : item.basis;
    return {
      ...item,
      id,
      original,
      basis,
      selected:
        Boolean(original) &&
        (selected[id] ?? Boolean(basis && PRESELECTED.includes(basis))),
    };
  });
  return focusId
    ? [...rows].sort(
        (a, b) => Number(b.id === focusId) - Number(a.id === focusId),
      )
    : rows;
}

export const toMatchPairs = (rows: MatchRow[]): InvoiceMatchPair[] =>
  rows.flatMap(({ id, selected, original, basis }) =>
    selected && original
      ? [{ adjustingInvoiceId: id, originalInvoiceId: original.id, basis }]
      : [],
  );

/** Giá trị hóa đơn gốc sau khi cộng mọi hóa đơn điều chỉnh đang chọn cho nó (tính cả dòng đang xét). */
export function effectiveAfterMatch(
  row: MatchRow,
  rows: MatchRow[],
): number | null {
  const { original } = row;
  if (!original) return null;
  return rows.reduce(
    (sum, item) =>
      item.original?.id === original.id && (item.selected || item.id === row.id)
        ? sum + item.adjusting.totalAmount
        : sum,
    original.effectiveAmount,
  );
}

export const matchInvoiceNo = (
  invoice: Pick<InvoiceMatchInvoice, "serialNo" | "invoiceNo">,
): string => [invoice.serialNo, invoice.invoiceNo].filter(Boolean).join("-");

export const formatMatchDate = (value: string): string =>
  value.slice(0, 10).split("-").reverse().join("/");
