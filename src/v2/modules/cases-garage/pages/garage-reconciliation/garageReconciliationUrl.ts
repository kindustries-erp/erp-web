import type { GarageReconScope } from "../../domain/caseReconciliation.type";

export const GARAGE_RECONCILIATION_PATH = "/garage-reconciliation";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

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
  const [from, to] = [params.get("from") ?? "", params.get("to") ?? ""];
  return DAY.test(from) && DAY.test(to) && from <= to
    ? { dateFrom: from, dateTo: to }
    : null;
}
