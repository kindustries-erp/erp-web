import * as React from "react";
import { ArrowDownToLine, Pause } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CopyButton } from "@/v2/shared/components/atoms/v2-copy-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2SyncProgressFilter } from "./V2SyncProgress.type";

export interface V2SyncProgressToolbarProps {
  filter: V2SyncProgressFilter;
  onFilterChange: (filter: V2SyncProgressFilter) => void;
  total: number;
  issueCount: number;
  follow: boolean;
  onFollowChange: (follow: boolean) => void;
  /** Văn bản log đầy đủ để sao chép */
  copyText: string;
}

/** Thanh công cụ của terminal: lọc dòng, sao chép log, bật/tắt tự cuộn */
export const V2SyncProgressToolbar: React.FC<V2SyncProgressToolbarProps> = ({
  filter,
  onFilterChange,
  total,
  issueCount,
  follow,
  onFollowChange,
  copyText,
}) => {
  const { t } = useV2Translation();
  const followLabel = follow
    ? t("v2.syncProgress.pauseScroll", "Tạm dừng tự cuộn")
    : t("v2.syncProgress.resumeScroll", "Tự cuộn theo dòng mới");

  return (
    <div className="flex items-center justify-between gap-2">
      <div
        role="group"
        aria-label={t("v2.syncProgress.filterLabel", "Lọc nhật ký")}
        className="flex items-center gap-1"
      >
        <V2Button
          type="button"
          size="xs"
          variant={filter === "all" ? "secondary" : "ghost"}
          aria-pressed={filter === "all"}
          onClick={() => onFilterChange("all")}
        >
          {t("v2.syncProgress.filterAll", {
            defaultValue: "Tất cả ({{count}})",
            count: total,
          })}
        </V2Button>
        <V2Button
          type="button"
          size="xs"
          variant={filter === "issues" ? "secondary" : "ghost"}
          aria-pressed={filter === "issues"}
          className={issueCount > 0 ? "text-destructive" : ""}
          onClick={() => onFilterChange("issues")}
        >
          {t("v2.syncProgress.filterIssues", {
            defaultValue: "Cảnh báo & lỗi ({{count}})",
            count: issueCount,
          })}
        </V2Button>
      </div>
      <div className="flex items-center gap-1">
        <V2Button
          type="button"
          size="xs"
          variant="ghost"
          aria-pressed={!follow}
          aria-label={followLabel}
          title={followLabel}
          className="h-6 w-6 p-0"
          onClick={() => onFollowChange(!follow)}
        >
          {follow ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownToLine className="h-3.5 w-3.5" />
          )}
        </V2Button>
        <V2CopyButton
          value={copyText}
          label={t("v2.syncProgress.copy", "Sao chép nhật ký")}
        />
        {!follow && (
          <V2Text as="span" variant="caption" color="muted">
            {t("v2.syncProgress.paused", "Đã tạm dừng")}
          </V2Text>
        )}
      </div>
    </div>
  );
};
V2SyncProgressToolbar.displayName = "V2SyncProgressToolbar";
