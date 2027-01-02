import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { buildFormulaWorkbook } from "../domain/rules/reconciliationFormulaWorkbook.rule";
import type { ReconciliationTranslate } from "../domain/rules/reconciliationText.rule";
import type { ReconciliationFormulaSource } from "../domain/types/reconciliationFormula.types";

/** Dựng bảng tính có công thức; có ô phải giữ số thì báo ngay để người dùng biết chỗ xem. */
export function useReconciliationFormulas(k: ReconciliationTranslate) {
  const showToast = useV2ToastStore((s) => s.showToast);
  return (sources: ReconciliationFormulaSource[]) => {
    const { sheets, mismatches } = buildFormulaWorkbook(sources, {
      total: k("page.total"),
      totalIn: k("page.totalIn"),
      totalOut: k("page.totalOut"),
      flow: k("page.flowColumn"),
      shown: k("page.shownColumn"),
      mismatch: k("page.formulaMismatch"),
    });
    if (mismatches) {
      showToast({
        title: k("page.formulaHeld", { count: mismatches }),
        variant: "warning",
      });
    }
    return sheets;
  };
}
