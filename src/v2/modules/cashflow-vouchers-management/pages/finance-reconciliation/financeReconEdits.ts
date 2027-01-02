import type {
  ReconciliationTranslate,
  SheetGridEdit,
  SheetGridValue,
} from "@/v2/core/reconciliation";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  FinanceReconDraftRow,
  FinanceReconRecord,
} from "../../domain/financeRecon.type";
import {
  changeFinanceTarget,
  financeLinkRoom,
  rebuildFinance,
  setFinanceField,
  setFinanceInvoiceField,
  setFinanceLink,
  setFinanceMemo,
} from "../../domain/financeReconDraft.rule";
import type { FinanceReconModel } from "../../domain/financeReconModel.rule";
import {
  FINANCE_FIELD_COLUMNS,
  FINANCE_INVOICE_COLUMNS,
  financeTargetKey,
} from "./financeReconCells";

interface Result {
  draft: FinanceReconDraftRow[];
  /** Lý do các ô không nhận được, không lặp. */
  problems: string[];
}

const textOf = (value: SheetGridValue) =>
  value === null ? null : String(value);

/** Ghi các ô vừa sửa vào nháp, lần lượt: ô sau tính số còn lại theo kết quả của ô trước. */
export function applyFinanceEdits(
  start: FinanceReconModel,
  draft: FinanceReconDraftRow[],
  records: ReadonlyMap<string, FinanceReconRecord>,
  edits: SheetGridEdit[],
  k: ReconciliationTranslate,
): Result {
  const problems = new Set<string>();
  let model = start;
  let next = draft;
  for (const { rowId, key, value } of edits) {
    const record = records.get(rowId);
    if (!record) continue;
    const before = next;
    if (key === "memo") next = setFinanceMemo(next, record, textOf(value));
    else if (key === financeTargetKey(record)) {
      const changed = changeFinanceTarget(next, model, record, textOf(value));
      if (changed) next = changed;
      else problems.add(k("page.documentFull"));
    } else if (key === "amount" && record.pair) {
      const { pair } = record;
      const amount = Number(value ?? 0);
      const room = financeLinkRoom(model, pair.sourceId, pair.invoiceId);
      if (amount > room) {
        problems.add(k("page.overAmount", { max: formatNumber(room) }));
      } else next = setFinanceLink(next, model.index, { ...pair, amount });
    } else if (record.sheet === "invoice" && key in FINANCE_INVOICE_COLUMNS) {
      next = setFinanceInvoiceField(
        next,
        model,
        record.invoiceId!,
        FINANCE_INVOICE_COLUMNS[key],
        textOf(value),
      );
    } else if (key in FINANCE_FIELD_COLUMNS && record.sourceId) {
      next = setFinanceField(
        next,
        model,
        record.sourceId,
        FINANCE_FIELD_COLUMNS[key],
        textOf(value),
      );
    }
    if (next !== before && edits.length > 1)
      model = rebuildFinance(model, next);
  }
  return { draft: next, problems: [...problems] };
}
