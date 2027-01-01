import type { SheetGridOption } from "@/v2/core/reconciliation";
import { formatDisplayDate } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  FinanceReconReason,
  FinanceReconRecord,
} from "./financeRecon.type";
import { financeLinkRoom } from "./financeReconDraft.rule";
import type { FinanceReconModel } from "./financeReconModel.rule";

interface Candidate {
  id: string;
  code: string;
  name: string;
  date: string;
  left: number;
  room: number;
  reasons: FinanceReconReason[];
  sameParty: boolean;
  taken: boolean;
}

/**
 * Chứng từ cùng chiều tiền để chọn cho một hàng. Có gợi ý đứng đầu, rồi cùng đối tác, rồi tới số tiền gần nhất, rồi
 * gần ngày. Chứng từ đã hết chỗ giấu sau ô "Hiện cả chứng từ đã dùng hết".
 */
function listCandidates(
  model: FinanceReconModel,
  record: FinanceReconRecord,
): Candidate[] {
  const { view, index } = model;
  const { pair } = record;
  const list: Candidate[] = [];
  const reasonsOf = new Map(
    view.suggestions.map((s) => [`${s.sourceId}|${s.invoiceId}`, s.reasons]),
  );
  const add = (
    sourceId: string,
    invoiceId: string,
    item: Pick<Candidate, "id" | "code" | "name" | "date" | "left">,
  ) => {
    const source = index.sources.get(sourceId)!;
    const invoice = index.invoices.get(invoiceId)!;
    const current = pair?.sourceId === sourceId && pair.invoiceId === invoiceId;
    const partnerId = model.fieldOf(source, "partnerId");
    list.push({
      ...item,
      room: financeLinkRoom(model, sourceId, invoiceId, pair),
      reasons: reasonsOf.get(`${sourceId}|${invoiceId}`) ?? [],
      sameParty: partnerId !== null && partnerId === invoice.partnerId,
      taken:
        !current &&
        Boolean(
          model.bySource.get(sourceId)?.some((p) => p.invoiceId === invoiceId),
        ),
    });
  };
  if (record.sheet === "statement") {
    for (const i of view.invoices) {
      if (i.direction !== record.direction || !i.usable) continue;
      add(record.sourceId!, i.id, {
        id: i.id,
        code: i.code,
        name: i.party,
        date: i.date,
        left: model.invoiceLeft(i),
      });
    }
  } else {
    for (const s of view.sources) {
      if (s.direction !== record.direction || s.loan) continue;
      add(s.id, record.invoiceId!, {
        id: s.id,
        code: s.code,
        name: s.description,
        date: s.date,
        left: model.sourceLeft(s),
      });
    }
  }
  return list.filter((c) => !c.taken);
}

export function financeDocumentOptions(
  model: FinanceReconModel,
  record: FinanceReconRecord,
  k: (key: string, vars?: Record<string, unknown>) => string,
): SheetGridOption[] {
  const statement = record.sheet === "statement";
  const need =
    record.pair?.amount ??
    (statement
      ? model.sourceLeft(model.index.sources.get(record.sourceId!)!)
      : model.invoiceLeft(model.index.invoices.get(record.invoiceId!)!));
  const day = Date.parse(String(record.cells.date));
  const gap = (c: Candidate) => Math.abs(Date.parse(c.date) - day);
  const groupOf = (c: Candidate) =>
    c.reasons.length ? "suggested" : c.sameParty ? "sameParty" : "otherParty";
  const order = { suggested: 0, sameParty: 1, otherParty: 2 };
  return listCandidates(model, record)
    .sort(
      (a, b) =>
        order[groupOf(a)] - order[groupOf(b)] ||
        b.reasons.length - a.reasons.length ||
        Math.abs(a.left - need) - Math.abs(b.left - need) ||
        gap(a) - gap(b),
    )
    .map((c) => ({
      value: c.id,
      label: c.code,
      description: c.name,
      detail: [
        k("page.documentLeft", {
          left: formatNumber(c.left),
          date: formatDisplayDate(c.date),
        }),
        ...c.reasons.map((r) => k(`page.reasons.${r}`)),
      ].join(" · "),
      group: k(`page.${groupOf(c)}`),
      search: String(c.left),
      extra: c.room <= 0,
    }));
}
