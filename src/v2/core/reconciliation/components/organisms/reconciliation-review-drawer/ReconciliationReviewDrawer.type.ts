import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import type { ReconciliationChange } from "../../../domain/types/reconciliation.types";
import type {
  ReconciliationReview,
  ReconciliationReviewRow,
} from "../../../domain/types/reconciliationReview.types";
import type { ReconciliationReviewCellFormat } from "../../molecules/reconciliation-review-row-detail";

/** Phần module truyền vào: cột riêng của dòng file và cách hiện ô. */
export interface ReconciliationReviewView extends ReconciliationReviewCellFormat {
  /** Cột nghiệp vụ, chen giữa cột Trạng thái và cột Thông báo. */
  rowColumns: V2Column<ReconciliationReviewRow>[];
  /** Cột Thông báo đứng ngay sau Trạng thái, không phải cuộn mới thấy. */
  messagesFirst?: boolean;
}

export interface ReconciliationReviewDrawerProps {
  open: boolean;
  onClose: () => void;
  review: ReconciliationReview;
  changes: ReconciliationChange[];
  fileName?: string;
  view: ReconciliationReviewView;
  /** Id thay đổi đang chọn. */
  selected: string[];
  onSelectionChange: (changeIds: string[]) => void;
  /** Có quyền áp dụng. */
  canApply: boolean;
  applying: boolean;
  confirming: boolean;
  onConfirmingChange: (open: boolean) => void;
  onApply: (changeIds: string[]) => Promise<boolean>;
}
