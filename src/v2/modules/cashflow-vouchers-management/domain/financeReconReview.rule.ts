import type {
  ReconciliationDiff,
  ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import type { FinanceReconApiDiff } from "../api/financeReconWebApi";
import type { FinanceReconModel } from "./financeReconModel.rule";

/** Đổi số hàng trong nháp thành mã chứng từ để người dùng biết ô nào sai. */
export function toFinanceReconDiff(
  { draftKeys, ...diff }: FinanceReconApiDiff,
  model: FinanceReconModel,
  k: ReconciliationTranslate,
): ReconciliationDiff {
  const nameOf = (rowNumber: number) => {
    const row = model.draft.get(draftKeys[rowNumber] ?? "");
    if (!row || row.kind === "MEMO") return "";
    const code =
      row.kind === "INVOICE"
        ? model.index.invoices.get(row.invoiceId)?.code
        : model.index.sources.get(row.sourceId)?.code;
    const target =
      row.kind === "LINK"
        ? model.index.invoices.get(row.invoiceId)?.code
        : k(`change.fields.${row.field}`);
    return [code, target].filter(Boolean).join(" · ");
  };
  return {
    ...diff,
    errors: diff.errors.map((error) => ({
      ...error,
      message: [nameOf(error.rowNumber), error.message]
        .filter(Boolean)
        .join(": "),
    })),
  };
}
