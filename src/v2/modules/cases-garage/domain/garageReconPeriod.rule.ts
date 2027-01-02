import {
  periodTitle,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import type { GarageReconScope } from "./caseReconciliation.type";
import type { GarageReconWebSession } from "./garageReconWeb.type";

/** Tên của phiên đang điền dở: kỳ hoặc mã phiếu. */
export function sessionTitle(
  session: GarageReconWebSession,
  k: ReconciliationTranslate,
) {
  const { dateFrom, dateTo, caseCodes } = session;
  if (dateFrom && dateTo) return periodTitle(dateFrom, dateTo, k);
  return caseCodes.length === 1
    ? k("drawer.caseTitle", { code: caseCodes[0] })
    : k("drawer.manyCases", { count: session.caseIds.length });
}

/** Phạm vi để mở lại; phiên nhiều phiếu rời không có đường mở trên web. */
export function sessionScope(
  session: GarageReconWebSession,
): GarageReconScope | null {
  const { dateFrom, dateTo, caseIds } = session;
  if (dateFrom && dateTo) return { dateFrom, dateTo };
  return caseIds.length === 1 ? { caseId: caseIds[0] } : null;
}
