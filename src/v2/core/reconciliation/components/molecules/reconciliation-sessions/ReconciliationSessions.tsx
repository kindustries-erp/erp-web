import type * as React from "react";
import { V2Button, V2Loading, V2Text } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import "../../../reconciliation.locale";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

export interface ReconciliationSessionItem {
  id: string;
  title: string;
  /** Số hàng đã điền. */
  filled: number;
  savedAt: string;
  onOpen: () => void;
}

export interface ReconciliationSessionsProps {
  /** Chưa có: đang tải. */
  items?: ReconciliationSessionItem[];
  isError: boolean;
  onRetry: () => void;
}

const savedText = (at: string) =>
  new Date(at).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });

/** Các phiên còn ô đã điền mà chưa ghi, bấm để làm tiếp. */
export const ReconciliationSessions: React.FC<ReconciliationSessionsProps> = ({
  items,
  isError,
  onRetry,
}) => {
  const k = useReconciliationText();
  const { isMobile } = useViewport();

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-2">
        <V2Text color="muted">{k("drawer.sessionsError")}</V2Text>
        <V2Button size="sm" variant="outline" onClick={onRetry}>
          {k("drawer.retry")}
        </V2Button>
      </div>
    );
  }
  if (!items) return <V2Loading size="sm" />;
  if (!items.length) {
    return <V2Text color="muted">{k("drawer.noSession")}</V2Text>;
  }
  return (
    <ul className="divide-y divide-border">
      {items.map(({ id, title, filled, savedAt, onOpen }) => {
        const action = k(isMobile ? "drawer.view" : "drawer.resume");
        return (
          <li key={id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <V2Text weight="medium" truncate>
                {title}
              </V2Text>
              <V2Text variant="caption" color="muted">
                {k("drawer.filled", {
                  count: filled,
                  time: savedText(savedAt),
                })}
              </V2Text>
            </div>
            <V2Button
              size="sm"
              variant="outline"
              className="min-h-11 shrink-0 md:min-h-8"
              aria-label={`${action}: ${title}`}
              onClick={onOpen}
            >
              {action}
            </V2Button>
          </li>
        );
      })}
    </ul>
  );
};
ReconciliationSessions.displayName = "ReconciliationSessions";
