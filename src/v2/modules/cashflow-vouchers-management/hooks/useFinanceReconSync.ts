import { useQueryClient } from "@tanstack/react-query";
import {
  announceReconciliationApplied,
  useReconciliationTabSync,
} from "@/v2/core/reconciliation";
import { invalidateCashflow } from "../api/mutations/invalidateCashflow";

const CHANNEL = "finance-reconciliation";

export const announceFinanceReconApplied = () =>
  announceReconciliationApplied(CHANNEL);

/** Lấy lại dòng tiền, lịch sử và phiên đang dở khi trang đối soát ở tab khác vừa ghi. */
export function useFinanceReconTabSync() {
  const client = useQueryClient();
  useReconciliationTabSync(CHANNEL, () => invalidateCashflow(client));
}
