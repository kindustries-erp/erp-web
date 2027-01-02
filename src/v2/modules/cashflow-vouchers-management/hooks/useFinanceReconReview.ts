import {
  useReconciliationDraftReview,
  type ReconciliationDraftReviewOptions,
} from "@/v2/core/reconciliation";
import { financeReconWebApi } from "../api/financeReconWebApi";
import type { FinanceReconView } from "../domain/financeRecon.type";
import type { FinanceReconModel } from "../domain/financeReconModel.rule";
import { toFinanceReconDiff } from "../domain/financeReconReview.rule";
import { announceFinanceReconApplied } from "./useFinanceReconSync";
import { useReconciliationFinancePort } from "./useReconciliationFinancePort";

interface Options extends Pick<
  ReconciliationDraftReviewOptions,
  "flush" | "getVersion" | "onApplied" | "k"
> {
  view: FinanceReconView;
  model: FinanceReconModel;
}

/** Kiểm tra nháp, xem trước rồi ghi một lần. */
export function useFinanceReconReview({
  view,
  model,
  onApplied,
  ...options
}: Options) {
  const port = useReconciliationFinancePort(view.sourceType);
  return useReconciliationDraftReview({
    ...options,
    preview: async (version) =>
      toFinanceReconDiff(
        await financeReconWebApi.preview(view.id, version),
        model,
        options.k,
      ),
    apply: port.apply,
    onApplied: () => {
      port.onDataChanged();
      announceFinanceReconApplied();
      onApplied();
    },
  });
}
