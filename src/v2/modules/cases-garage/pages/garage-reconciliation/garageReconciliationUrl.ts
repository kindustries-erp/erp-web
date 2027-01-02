import { readPeriodScope } from "@/v2/core/reconciliation";
import type { GarageReconScope } from "../../domain/caseReconciliation.type";

export const GARAGE_RECONCILIATION_PATH = "/garage-reconciliation";

export const garageReconciliationUrl = (scope: GarageReconScope) =>
  `${GARAGE_RECONCILIATION_PATH}?${new URLSearchParams(
    "caseId" in scope
      ? { caseId: scope.caseId }
      : { from: scope.dateFrom, to: scope.dateTo },
  )}`;

/** Mở trang đối soát ở tab trình duyệt riêng. */
export const openGarageReconciliation = (scope: GarageReconScope) => {
  window.open(garageReconciliationUrl(scope), "_blank", "noopener");
};

/** Phạm vi trên link; thiếu hoặc sai thì `null`. */
export function readGarageReconScope(search: string): GarageReconScope | null {
  const params = new URLSearchParams(search);
  const caseId = params.get("caseId");
  if (caseId) return { caseId };
  return readPeriodScope(params);
}
