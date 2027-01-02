import type {
  FinanceReconDraftRow,
  FinanceReconField,
  FinanceReconInvoice,
  FinanceReconInvoiceField,
  FinanceReconLivePair,
  FinanceReconPair,
  FinanceReconSource,
  FinanceReconSuggestion,
  FinanceReconVerdict,
  FinanceReconView,
} from "./financeRecon.type";
import {
  createFinancePurposes,
  EMPTY_FINANCE_CATALOG,
  type FinanceReconCatalog,
} from "./financeReconPurpose.rule";

export const roundMoney = (n: number) => Math.round(n * 100) / 100;
export const linkId = (sourceId: string, invoiceId: string) =>
  `link:${sourceId}:${invoiceId}`;
export const fieldId = (
  entityId: string,
  field: FinanceReconField | FinanceReconInvoiceField,
) => `field:${entityId}:${field}`;

/** Phần không đổi khi điền: dựng một lần cho mỗi bộ số liệu. */
export interface FinanceReconIndex {
  sources: Map<string, FinanceReconSource>;
  invoices: Map<string, FinanceReconInvoice>;
  saved: Map<string, FinanceReconPair>;
  /** Số hóa đơn còn cấn được nếu gỡ hết các cặp thấy trong phiên. */
  room: Map<string, number>;
  partnerLabels: Map<string, string>;
  branchLabels: Map<string, string>;
  purposes: ReturnType<typeof createFinancePurposes>;
}

const labels = (options: { id: string; label: string }[]) =>
  new Map(options.map((o) => [o.id, o.label]));

export function indexFinanceRecon(
  view: FinanceReconView,
  catalog: FinanceReconCatalog = EMPTY_FINANCE_CATALOG,
): FinanceReconIndex {
  const room = new Map(view.invoices.map((i) => [i.id, i.open]));
  for (const p of view.pairs) {
    room.set(p.invoiceId, (room.get(p.invoiceId) ?? 0) + p.amount);
  }
  return {
    sources: new Map(view.sources.map((s) => [s.id, s])),
    invoices: new Map(view.invoices.map((i) => [i.id, i])),
    saved: new Map(view.pairs.map((p) => [linkId(p.sourceId, p.invoiceId), p])),
    room,
    partnerLabels: labels(view.partners),
    branchLabels: labels(view.branches),
    purposes: createFinancePurposes(catalog, view.purposes),
  };
}

const groupBy = <T>(items: T[], keyOf: (item: T) => string) => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
};

export type FinanceReconModel = ReturnType<typeof buildFinanceRecon>;

/** Số liệu máy chủ ghép nháp: cặp đang có hiệu lực, số còn lại hai phía, gợi ý còn dùng được. */
export function buildFinanceRecon(
  view: FinanceReconView,
  index: FinanceReconIndex,
  draft: FinanceReconDraftRow[],
) {
  const byId = new Map(draft.map((d) => [d.id, d]));
  const live: FinanceReconLivePair[] = [];
  for (const saved of view.pairs) {
    const own = byId.get(linkId(saved.sourceId, saved.invoiceId));
    if (own?.kind !== "LINK") live.push({ ...saved, saved });
    else if (own.amount > 0) {
      live.push({
        ...saved,
        amount: own.amount,
        note: own.note ?? null,
        saved,
      });
    }
  }
  for (const own of draft) {
    if (own.kind !== "LINK" || !own.amount || index.saved.has(own.id)) continue;
    const { sourceId, invoiceId, amount, note = null } = own;
    live.push({ sourceId, invoiceId, amount, note, garage: null, saved: null });
  }
  const bySource = groupBy(live, (p) => p.sourceId);
  const byInvoice = groupBy(live, (p) => p.invoiceId);
  const sum = (pairs: FinanceReconPair[] = []) =>
    pairs.reduce((total, p) => total + p.amount, 0);

  const fieldOf = (
    source: FinanceReconSource,
    field: FinanceReconField,
  ): string | null => {
    const own = byId.get(fieldId(source.id, field));
    if (own?.kind === "FIELD") return own.value;
    return field === "branchIds"
      ? source.branchIds.join(",") || null
      : source[field];
  };
  const invoiceFieldOf = (
    invoice: FinanceReconInvoice,
    field: FinanceReconInvoiceField,
  ): string | null => {
    const own = byId.get(fieldId(invoice.id, field));
    if (own?.kind === "INVOICE") return own.value;
    return field === "invoicePurpose" ? invoice.purposeId : invoice.note;
  };
  const isExempt = (source: FinanceReconSource) =>
    source.loan ||
    Boolean(index.purposes.get(fieldOf(source, "purpose"))?.noInvoice);
  const sourceLeft = (source: FinanceReconSource) =>
    roundMoney(source.amount - sum(bySource.get(source.id)));
  const invoiceLeft = (invoice: FinanceReconInvoice) =>
    roundMoney(
      (index.room.get(invoice.id) ?? 0) - sum(byInvoice.get(invoice.id)),
    );

  const sourceVerdict = (source: FinanceReconSource): FinanceReconVerdict => {
    if (!bySource.has(source.id))
      return isExempt(source) ? "exempt" : "noInvoice";
    const left = sourceLeft(source);
    return left === 0 ? "done" : left > 0 ? "partial" : "over";
  };
  const invoiceVerdict = (
    invoice: FinanceReconInvoice,
  ): FinanceReconVerdict => {
    if (!invoice.usable) return "pending";
    const left = invoiceLeft(invoice);
    if (left < 0) return "over";
    if (left === 0) return "done";
    return byInvoice.has(invoice.id) || invoice.elsewhere > 0
      ? "partial"
      : "noMoney";
  };

  // Gợi ý của máy chủ tính theo số lúc mở phiên: bỏ cái mà nháp đã làm hết chỗ.
  const suggestions = view.suggestions.filter((s) => {
    const source = index.sources.get(s.sourceId);
    const invoice = index.invoices.get(s.invoiceId);
    return (
      source &&
      invoice &&
      !bySource.has(source.id) &&
      !isExempt(source) &&
      invoiceLeft(invoice) >= s.amount
    );
  });
  const rank = (s: FinanceReconSuggestion) =>
    Number(s.strong) * 10 + s.reasons.length;
  const best = (keyOf: (s: FinanceReconSuggestion) => string) => {
    const top = new Map<string, FinanceReconSuggestion>();
    for (const s of suggestions) {
      const known = top.get(keyOf(s));
      if (!known || rank(s) > rank(known)) top.set(keyOf(s), s);
    }
    return top;
  };

  return {
    view,
    index,
    draft: byId,
    bySource,
    byInvoice,
    fieldOf,
    invoiceFieldOf,
    isExempt,
    sourceLeft,
    invoiceLeft,
    sourceVerdict,
    invoiceVerdict,
    suggestions,
    bestOfSource: best((s) => s.sourceId),
    bestOfInvoice: best((s) => s.invoiceId),
  };
}
