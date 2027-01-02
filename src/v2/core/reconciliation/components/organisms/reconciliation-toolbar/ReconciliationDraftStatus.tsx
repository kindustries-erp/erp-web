import type * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import type { ReconciliationDraftStatus as DraftState } from "../../../hooks/useReconciliationDraft";

export interface ReconciliationDraftStatusProps {
  draftStatus: DraftState;
  savedAt: string | null;
  onSaveDraft: () => void;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Trạng thái lưu nháp; lưu lỗi thì có nút lưu lại. */
export const ReconciliationDraftStatus: React.FC<
  ReconciliationDraftStatusProps
> = ({ draftStatus, savedAt, onSaveDraft, k }) => {
  if (draftStatus === "clean" || draftStatus === "conflict") return null;
  const time = savedAt
    ? new Date(savedAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
  return (
    <div role="status" className="flex shrink-0 items-center gap-2">
      <V2Text
        variant="body-sm"
        color="muted"
        className={draftStatus === "error" ? "text-destructive" : undefined}
      >
        {draftStatus === "saving"
          ? k("page.saving")
          : draftStatus === "saved"
            ? k("page.saved", { time })
            : k("page.saveError")}
      </V2Text>
      {draftStatus === "error" && (
        <V2Button size="sm" variant="outline" onClick={onSaveDraft}>
          {k("page.saveRetry")}
        </V2Button>
      )}
    </div>
  );
};
ReconciliationDraftStatus.displayName = "ReconciliationDraftStatus";
