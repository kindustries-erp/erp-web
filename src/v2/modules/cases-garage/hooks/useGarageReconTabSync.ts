import { useQueryClient } from "@tanstack/react-query";
import {
  announceReconciliationApplied,
  useReconciliationTabSync,
} from "@/v2/core/reconciliation";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";

const CHANNEL = "garage-reconciliation";

export const announceGarageReconApplied = () =>
  announceReconciliationApplied(CHANNEL);

/** Lấy lại số liệu phiếu, thu chi và lịch sử khi trang đối soát ở tab khác vừa ghi. */
export function useGarageReconTabSync() {
  const client = useQueryClient();
  useReconciliationTabSync(
    CHANNEL,
    () => void invalidateCaseData(client, false),
  );
}
