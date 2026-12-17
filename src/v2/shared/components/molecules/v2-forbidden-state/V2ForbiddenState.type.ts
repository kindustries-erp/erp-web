import type * as React from "react";

export interface V2ForbiddenStateProps {
  /** Mã trạng thái hiển thị (mặc định `"403"`) */
  code?: string;
  /** Tiêu đề lỗi (mặc định `t("v2.guard.forbiddenTitle")`) */
  title?: string;
  /** Mô tả lý do không có quyền (mặc định `t("v2.guard.forbiddenHint")`) */
  description?: string;
  /** Nhãn nút quay lại (mặc định `t("v2.guard.backHome")`) */
  actionLabel?: string;
  /** Hành động khi bấm nút quay lại; ẩn nút nếu truyền `null` hoặc không truyền `onGoHome` */
  onGoHome?: (() => void) | null;
  /** `data-testid` tùy chỉnh (mặc định `"v2-forbidden-state"`) */
  testId?: string;
  /** Class bổ sung */
  className?: string;
  /** Icon thay thế nếu cần */
  icon?: React.ReactNode;
}
