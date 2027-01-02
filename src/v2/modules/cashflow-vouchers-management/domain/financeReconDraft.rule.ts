import type {
  FinanceReconDraftRow,
  FinanceReconField,
  FinanceReconInvoiceField,
  FinanceReconLinkDraft,
  FinanceReconRecord,
  FinanceReconSuggestion,
} from "./financeRecon.type";
import {
  buildFinanceRecon,
  fieldId,
  linkId,
  roundMoney,
  type FinanceReconIndex,
  type FinanceReconModel,
} from "./financeReconModel.rule";

type Draft = FinanceReconDraftRow[];

/** Thay mục cùng khóa tại chỗ để thứ tự nháp không nhảy; `null` là bỏ. */
function put(draft: Draft, id: string, next: FinanceReconDraftRow | null) {
  const at = draft.findIndex((d) => d.id === id);
  if (at < 0) return next ? [...draft, next] : draft;
  return next
    ? draft.map((d, i) => (i === at ? next : d))
    : draft.filter((_, i) => i !== at);
}

/** Đặt số tiền của một cặp; trùng bản đã ghi thì bỏ khỏi nháp. */
export function setFinanceLink(
  draft: Draft,
  index: FinanceReconIndex,
  link: Pick<
    FinanceReconLinkDraft,
    "sourceId" | "invoiceId" | "amount" | "note"
  >,
): Draft {
  const { sourceId, invoiceId } = link;
  const id = linkId(sourceId, invoiceId);
  const saved = index.saved.get(id);
  const amount = roundMoney(link.amount);
  const note = link.note?.trim() || null;
  const same = saved
    ? saved.amount === amount && (!amount || (saved.note ?? null) === note)
    : !amount;
  return put(
    draft,
    id,
    same ? null : { id, kind: "LINK", sourceId, invoiceId, amount, note },
  );
}

export function setFinanceField(
  draft: Draft,
  model: FinanceReconModel,
  sourceId: string,
  field: FinanceReconField,
  raw: string | null,
): Draft {
  const source = model.index.sources.get(sourceId);
  if (!source) return draft;
  const value = raw?.trim() || null;
  const saved =
    field === "branchIds" ? source.branchIds.join(",") : source[field];
  const id = fieldId(sourceId, field);
  return put(
    draft,
    id,
    (saved?.trim() || null) === value
      ? null
      : { id, kind: "FIELD", sourceId, field, value },
  );
}

export function setFinanceInvoiceField(
  draft: Draft,
  { index }: FinanceReconModel,
  invoiceId: string,
  field: FinanceReconInvoiceField,
  raw: string | null,
): Draft {
  const invoice = index.invoices.get(invoiceId);
  if (!invoice) return draft;
  const value = raw?.trim() || null;
  const saved = field === "invoicePurpose" ? invoice.purposeId : invoice.note;
  const id = fieldId(invoiceId, field);
  return put(
    draft,
    id,
    (saved?.trim() || null) === value
      ? null
      : { id, kind: "INVOICE", invoiceId, field, value },
  );
}

/** Ghi chú riêng theo dòng tiền hoặc hóa đơn. */
export const memoId = (record: FinanceReconRecord) =>
  record.sheet === "statement"
    ? `memo:s:${record.sourceId}`
    : `memo:i:${record.invoiceId}`;
export const setFinanceMemo = (
  draft: Draft,
  record: FinanceReconRecord,
  text: string | null,
): Draft => {
  const id = memoId(record);
  return put(
    draft,
    id,
    text?.trim() ? { id, kind: "MEMO", text: text.trim() } : null,
  );
};

/** Số cấn được nhiều nhất cho một cặp, không tính phần cặp đó (và cặp `instead`) đang giữ. */
export function financeLinkRoom(
  model: FinanceReconModel,
  sourceId: string,
  invoiceId: string,
  instead?: { sourceId: string; invoiceId: string; amount: number },
): number {
  const source = model.index.sources.get(sourceId);
  const invoice = model.index.invoices.get(invoiceId);
  if (!source || !invoice) return 0;
  const own =
    model.bySource.get(sourceId)?.find((p) => p.invoiceId === invoiceId)
      ?.amount ?? 0;
  const freed = (key: "sourceId" | "invoiceId", id: string) =>
    instead && instead[key] === id ? instead.amount : own;
  return roundMoney(
    Math.max(
      0,
      Math.min(
        model.sourceLeft(source) + freed("sourceId", sourceId),
        model.invoiceLeft(invoice) + freed("invoiceId", invoiceId),
      ),
    ),
  );
}

/** Chọn, đổi hoặc gỡ (`target` null) chứng từ ở một hàng. Số tiền tự lấy phần còn lại nhỏ hơn của hai bên. */
export function changeFinanceTarget(
  draft: Draft,
  model: FinanceReconModel,
  record: FinanceReconRecord,
  target: string | null,
): Draft | null {
  const { index } = model;
  const { pair } = record;
  const [sourceId, invoiceId] =
    record.sheet === "statement"
      ? [record.sourceId!, target]
      : [target, record.invoiceId!];
  const unlinked = pair
    ? setFinanceLink(draft, index, { ...pair, amount: 0 })
    : draft;
  if (!sourceId || !invoiceId) return unlinked;
  if (pair?.sourceId === sourceId && pair.invoiceId === invoiceId) return draft;
  const taken = model.bySource
    .get(sourceId)
    ?.some((p) => p.invoiceId === invoiceId);
  const amount = financeLinkRoom(model, sourceId, invoiceId, pair);
  if (taken || !amount) return null;
  return setFinanceLink(unlinked, index, {
    sourceId,
    invoiceId,
    amount,
    // Cặp đã có ghi chú trước khi gỡ thì giữ lại.
    note: index.saved.get(linkId(sourceId, invoiceId))?.note ?? null,
  });
}

/** Nhận gợi ý vào nháp, lần lượt; cái nào hết chỗ vì gợi ý trước thì bỏ qua. */
export function acceptFinanceSuggestions(
  draft: Draft,
  model: FinanceReconModel,
  suggestions: FinanceReconSuggestion[],
): { draft: Draft; accepted: number } {
  let next = draft;
  let accepted = 0;
  const used = new Map<string, number>();
  const usedSources = new Set<string>();
  for (const s of suggestions) {
    const invoice = model.index.invoices.get(s.invoiceId);
    const left = invoice
      ? model.invoiceLeft(invoice) - (used.get(s.invoiceId) ?? 0)
      : 0;
    if (usedSources.has(s.sourceId) || left < s.amount) continue;
    next = setFinanceLink(next, model.index, s);
    usedSources.add(s.sourceId);
    used.set(s.invoiceId, (used.get(s.invoiceId) ?? 0) + s.amount);
    accepted += 1;
  }
  return { draft: next, accepted };
}

/** Các mục nháp thuộc dòng tiền hoặc hóa đơn của hàng, không kể ghi chú riêng. */
const ownedBy =
  (record: FinanceReconRecord) =>
  (row: FinanceReconDraftRow): boolean =>
    record.sheet === "statement"
      ? (row.kind === "LINK" || row.kind === "FIELD") &&
        row.sourceId === record.sourceId
      : (row.kind === "LINK" || row.kind === "INVOICE") &&
        row.invoiceId === record.invoiceId;
export const hasFinanceDraft = (draft: Draft, record: FinanceReconRecord) =>
  draft.some(ownedBy(record));
export const resetFinanceRow = (draft: Draft, record: FinanceReconRecord) =>
  draft.filter((row) => !ownedBy(record)(row));

/** Số ô sẽ ghi vào hệ thống. */
export const countFinanceFills = (draft: Draft) =>
  draft.filter((d) => d.kind !== "MEMO").length;

/** Dùng cho lần sửa nhiều ô: mỗi ô tính trên kết quả của ô trước. */
export const rebuildFinance = (model: FinanceReconModel, draft: Draft) =>
  buildFinanceRecon(model.view, model.index, draft);
