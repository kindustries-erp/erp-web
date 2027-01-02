import {
  scopedReconciliationText,
  useReconciliationDraftReview,
  type ReconciliationDraftReviewOptions,
} from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { garageReconWebApi } from "../api/reconciliationGarageApi";
import "../reconciliationGarageWeb.locale";
import { announceGarageReconApplied } from "./useGarageReconTabSync";
import {
  toGarageReconDiff,
  useReconciliationGaragePort,
} from "./useReconciliationGaragePort";

export const GARAGE_RECON_WEB_SCOPE = "v2.reconciliationGarageWeb";

interface Options extends Pick<
  ReconciliationDraftReviewOptions,
  "flush" | "getVersion" | "onApplied"
> {
  sessionId: string;
}

/** Kiểm tra nháp garage, xem trước rồi ghi một lần. */
export function useGarageReconReview({
  sessionId,
  onApplied,
  ...options
}: Options) {
  const { t } = useV2Translation();
  const port = useReconciliationGaragePort({});
  const k = scopedReconciliationText(t, GARAGE_RECON_WEB_SCOPE);
  return useReconciliationDraftReview({
    ...options,
    k,
    preview: async (version) =>
      toGarageReconDiff(
        await garageReconWebApi.preview(sessionId, version),
        (target) => k(`change.targets.${target}`),
      ),
    apply: port.apply,
    onApplied: () => {
      port.onDataChanged();
      announceGarageReconApplied();
      onApplied();
    },
  });
}
