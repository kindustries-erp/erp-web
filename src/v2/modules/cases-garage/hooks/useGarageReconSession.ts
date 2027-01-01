import { useReconciliationSession } from "@/v2/core/reconciliation";
import { garageReconWebApi } from "../api/reconciliationGarageApi";
import type { GarageReconScope } from "../domain/caseReconciliation.type";

/** Mở phiên đối soát web theo kỳ hoặc một phiếu. */
export const useGarageReconSession = (scope: GarageReconScope | null) =>
  useReconciliationSession(
    "v2-garage-reconciliation-web",
    scope,
    garageReconWebApi,
  );
