import { readPeriodScope } from "@/v2/core/reconciliation";
import {
  isFinanceFillSheet,
  type FinanceReconFillSheet,
  type FinanceReconScope,
  type FinanceReconSheetKey,
} from "../../domain/financeRecon.type";

/** Nguồn và kỳ trên link; thiếu hoặc sai thì `null`. */
export function readFinanceReconScope(
  search: string,
): FinanceReconScope | null {
  const params = new URLSearchParams(search);
  const source = params.get("source");
  const period = readPeriodScope(params);
  return period && (source === "BANK" || source === "CASH")
    ? { sourceType: source, ...period }
    : null;
}

export function readFinanceReconSheet(search: string): FinanceReconFillSheet {
  const sheet = new URLSearchParams(search).get(
    "sheet",
  ) as FinanceReconSheetKey;
  return isFinanceFillSheet(sheet) ? sheet : "statement";
}
