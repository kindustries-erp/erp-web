import type { ReconciliationPanelState } from "./ReconciliationPanel.hook";
import type { ReconciliationFileStepProps } from "../../molecules/reconciliation-file-step";

export interface ReconciliationPanelProps extends Pick<
  ReconciliationFileStepProps,
  "accounts" | "defaultAccountId" | "defaultFrom" | "defaultTo" | "hideRange"
> {
  /** Từ `useReconciliationPanel`; nút áp dụng do người gọi đặt (`state.setConfirming(true)`). */
  state: ReconciliationPanelState;
  /** Quyền sửa nguồn: upload, áp dụng, hoàn tác. */
  canUpdate: boolean;
}
