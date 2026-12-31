import type { ReconciliationPanelState } from "./ReconciliationPanel.hook";
import type { ReconciliationFileStepProps } from "../../molecules/reconciliation-file-step";
import type { ReconciliationReviewView } from "../reconciliation-review-drawer";

export interface ReconciliationPanelProps extends Pick<
  ReconciliationFileStepProps,
  | "accounts"
  | "defaultAccountId"
  | "defaultFrom"
  | "defaultTo"
  | "hideRange"
  | "onOpenWeb"
> {
  /** Từ `useReconciliationPanel`; nút áp dụng do người gọi đặt (`state.setConfirming(true)`). */
  state: ReconciliationPanelState;
  /** Quyền sửa nguồn: upload, áp dụng, hoàn tác. */
  canUpdate: boolean;
  /**
   * Module trả `review` khi xem trước: cột và cách hiện ô của drawer xem trước. Có thì panel
   * tự mở drawer sau upload và thay bảng khác biệt bằng thẻ tóm tắt.
   */
  reviewView?: ReconciliationReviewView;
}
