export interface ApprovalsInboxPageProps {
  /** Chi nhánh đang chọn trên shell; bỏ trống là mọi chi nhánh. */
  branchId?: string;
  /** Mở trang gốc của chứng từ; tầng app truyền hàm điều hướng của shell. */
  onOpenPath: (path: string) => void;
}
