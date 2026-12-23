import type { GarageCaseDetail } from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  createNewGarageCaseLineDraft,
  isBlankGarageCaseLine,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import type { GarageCaseQuoteDraft } from "./garageCaseEntryQuote.helper";

type RecordOrigin = Pick<GarageCaseDetail, "origin"> | undefined;
type TaxDraft = Pick<GarageCaseEntryDraft, "quote" | "lines">;

const isTaxed = (line: Pick<GarageCaseEntryLineDraft, "taxRate">) =>
  (line.taxRate ?? 0) > 0;

/** Xuất hóa đơn thì mọi hạng mục phải có thuế suất; trừ phiếu KGara vì thuế nằm ở đầu phiếu. */
const requiresLineTax = (quote: GarageCaseQuoteDraft, record: RecordOrigin) =>
  quote.wantsInvoice && record?.origin !== "KGARA_SYNC";

/** Thuế suất dùng nhiều nhất trên bảng (tính cả dòng trống đã áp thuế); chưa có dòng nào nhập thì `null`. */
export function garageCaseCommonTaxRate(
  lines: readonly GarageCaseEntryLineDraft[],
): number | null {
  const counts = new Map<number, number>();
  for (const line of lines)
    if (isTaxed(line) && line.taxRate !== null)
      counts.set(line.taxRate, (counts.get(line.taxRate) ?? 0) + 1);
  let best: number | null = null;
  for (const [rate, count] of counts)
    if (best === null || count > (counts.get(best) ?? 0)) best = rate;
  return best;
}

/** Thuế suất điền sẵn cho dòng thêm mới; phiếu không bắt buộc thuế thì để trống. */
export const garageCaseNewLineTaxRate = (
  draft: TaxDraft,
  record?: RecordOrigin,
) =>
  requiresLineTax(draft.quote, record)
    ? garageCaseCommonTaxRate(draft.lines)
    : null;

/**
 * Khóa các dòng sai thuế khi xuất hóa đơn: thiếu thuế suất (trống hoặc 0), hoặc xe bảo hiểm có dòng khác mức
 * chung (hóa đơn bảo hiểm không tách được nhiều mức). Bỏ qua dòng trống.
 */
export function findGarageCaseTaxErrorLines(
  draft: TaxDraft,
  record?: RecordOrigin,
): string[] {
  if (!requiresLineTax(draft.quote, record)) return [];
  const lines = draft.lines.filter((line) => !isBlankGarageCaseLine(line));
  const common = draft.quote.isInsuranceVehicle
    ? garageCaseCommonTaxRate(lines)
    : null;
  return lines
    .filter(
      (line) => !isTaxed(line) || (common !== null && line.taxRate !== common),
    )
    .map((line) => line.key);
}

/** Lần đổi báo giá này bật "Xuất hóa đơn" hoặc "Xe bảo hiểm" mà bảng chưa đủ thuế: phải hỏi thuế suất trước. */
export function shouldAskGarageCaseTax(
  draft: TaxDraft,
  next: GarageCaseQuoteDraft,
  record?: RecordOrigin,
): boolean {
  if (!requiresLineTax(next, record)) return false;
  const turnedOn =
    !draft.quote.wantsInvoice ||
    (next.isInsuranceVehicle && !draft.quote.isInsuranceVehicle);
  return (
    turnedOn &&
    (!draft.lines.some(isTaxed) ||
      findGarageCaseTaxErrorLines({ ...draft, quote: next }, record).length > 0)
  );
}

/** Áp một thuế suất cho mọi dòng. Bảng chưa có dòng nào thì thêm dòng trống để giữ mức đã chọn. */
export const applyGarageCaseTaxRate = (
  lines: readonly GarageCaseEntryLineDraft[],
  taxRate: number,
): GarageCaseEntryLineDraft[] =>
  (lines.length
    ? lines
    : [{ ...createNewGarageCaseLineDraft(0), key: "new-tax" }]
  ).map((line) => ({ ...line, taxRate }));
