import React from "react";
import { History } from "lucide-react";

import { V2Button, V2Text } from "@/v2/shared/components";

export interface WorkflowVersionBannerProps {
  /** Câu báo đã dịch, ví dụ "Đang xem bản cũ: Bản 19/10/2026". */
  message: string;
  actionLabel: string;
  onBackToCurrent: () => void;
}

/** Dải báo dưới toolbar khi đang xem một phiên bản cũ của sơ đồ, kèm nút về bản hiện hành. */
export function WorkflowVersionBanner({
  message,
  actionLabel,
  onBackToCurrent,
}: WorkflowVersionBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-amber-50 px-3 py-1.5 dark:border-amber-900 dark:bg-amber-950/40"
    >
      <History className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden />
      <V2Text
        variant="body-sm"
        color="warning"
        weight="medium"
        className="flex-1"
      >
        {message}
      </V2Text>
      <V2Button
        variant="outline"
        size="sm"
        className="h-11 sm:h-7"
        onClick={onBackToCurrent}
      >
        {actionLabel}
      </V2Button>
    </div>
  );
}
