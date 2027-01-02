import type * as React from "react";
import type { useReconciliationDraft } from "../../../hooks/useReconciliationDraft";
import type { useReconciliationDraftReview } from "../../../hooks/useReconciliationDraftReview";
import type { useReconciliationSheetView } from "../../../hooks/useReconciliationSheetView";
import type { ReconciliationSheetGridProps } from "../reconciliation-sheet-grid";
import type { ReconciliationToolbarProps } from "../reconciliation-toolbar";

type SheetView = Omit<
  ReturnType<typeof useReconciliationSheetView>,
  "goTo" | "keepRows"
>;
type Draft = Omit<
  ReturnType<typeof useReconciliationDraft<unknown>>,
  "draft" | "change"
>;

export interface ReconciliationWorkspaceProps
  extends
    Pick<
      ReconciliationToolbarProps,
      | "title"
      | "subtitle"
      | "ui"
      | "setUi"
      | "verdicts"
      | "filled"
      | "onAddRow"
      | "action"
      | "refreshing"
      | "onRefresh"
      | "onHistory"
      | "onClose"
    >,
    Pick<
      ReconciliationSheetGridProps,
      | "describeCell"
      | "getEditor"
      | "onEdit"
      | "onOpenLink"
      | "onRemoveRow"
      | "onAcceptSuggestion"
      | "onAdd"
      | "editedRowIds"
      | "getRowMenu"
      | "renderRowCard"
      | "highlightRowId"
    > {
  /** Tiền tố khóa nhớ độ rộng cột. */
  memory: string;
  /** Tên file và bảng tính chép ra. */
  fileTitle: string;
  view: SheetView;
  draft: Draft;
  review: Pick<
    ReturnType<typeof useReconciliationDraftReview>,
    "checking" | "check" | "issues"
  >;
  /** Có quyền điền. */
  canUpdate: boolean;
  isMobile: boolean;
  /** Số mục nháp cần xem lại sau khi lấy số liệu mới. */
  moved: number;
  /** Đọc lại phiên khi nháp đã đổi ở nơi khác. */
  onReload: () => void;
  /** Các mục ghép chứng từ ở bảng hướng dẫn, chữ ở `guide.topics.<tên>`. */
  guideTopics: readonly string[];
  /** Trang có ô do chứng từ khác giữ. */
  hasLocks?: boolean;
  /** Nút về cách xem của riêng module. */
  tools?: React.ReactNode;
}
