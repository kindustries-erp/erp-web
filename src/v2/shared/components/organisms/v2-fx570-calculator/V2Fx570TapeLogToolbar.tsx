import * as React from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { AppTooltip, V2Button } from "@/v2/shared/components/atoms";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";

export interface V2Fx570TapeLogToolbarProps {
  filter: string;
  onFilterChange: (value: string) => void;
  hasFiltered: boolean;
  hasHistory: boolean;
  copiedAll: boolean;
  onCopyAll: () => void;
  onClearHistory: () => void;
}

export const V2Fx570TapeLogToolbar: React.FC<V2Fx570TapeLogToolbarProps> = ({
  filter,
  onFilterChange,
  hasFiltered,
  hasHistory,
  copiedAll,
  onCopyAll,
  onClearHistory,
}) => {
  const { t } = useV2Translation();
  const copyAllLabel = t(
    "v2.fx570Calculator.copyAllLog",
    "Sao chép toàn bộ log",
  );
  const clearLabel = t("v2.fx570Calculator.clearLog", "Xóa lịch sử");

  return (
    <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 shrink-0">
      <V2SearchInput
        value={filter}
        onChange={onFilterChange}
        debounceMs={100}
        showTooltip={false}
        placeholder={t(
          "v2.fx570Calculator.searchHistory",
          "Tìm log / lịch sử...",
        )}
        className="flex-1 w-full sm:w-full lg:w-full sm:focus-within:w-full"
        inputClassName="h-7 text-[11px] bg-muted border-transparent"
      />
      <div className="flex items-center gap-0.5 shrink-0">
        <AppTooltip
          content={copyAllLabel}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="h-6 w-6"
            disabled={!hasFiltered}
            onClick={onCopyAll}
            aria-label={copyAllLabel}
          >
            {copiedAll ? (
              <Check className="h-3 w-3 text-up-fg" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </V2Button>
        </AppTooltip>
        <AppTooltip
          content={clearLabel}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="h-6 w-6 text-muted-fg hover:text-destructive"
            disabled={!hasHistory}
            onClick={onClearHistory}
            aria-label={clearLabel}
          >
            <Trash2 className="h-3 w-3" />
          </V2Button>
        </AppTooltip>
      </div>
    </div>
  );
};
