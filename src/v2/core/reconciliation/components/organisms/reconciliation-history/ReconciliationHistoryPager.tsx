import type * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

export interface ReconciliationHistoryPagerProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Chuyển trang lịch sử; một trang thì ẩn. */
export const ReconciliationHistoryPager: React.FC<
  ReconciliationHistoryPagerProps
> = ({ page, totalPages, onPageChange }) => {
  const k = useReconciliationText();
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-2">
      <V2Button
        variant="outline"
        size="sm"
        aria-label={k("history.previous")}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft aria-hidden className="h-4 w-4" />
      </V2Button>
      <V2Text color="muted">
        {page}/{totalPages}
      </V2Text>
      <V2Button
        variant="outline"
        size="sm"
        aria-label={k("history.next")}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight aria-hidden className="h-4 w-4" />
      </V2Button>
    </div>
  );
};
ReconciliationHistoryPager.displayName = "ReconciliationHistoryPager";
