import * as React from "react";
import {
  ArrowDownLeft,
  Check,
  Copy,
  CornerDownLeft,
  Pencil,
  RotateCcw,
  X,
} from "lucide-react";
import { AppTooltip, V2Button } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import type { Fx570HistoryEntry } from "./fx570Calculator.type";

export interface V2Fx570TapeLogRowActionsProps {
  entry: Fx570HistoryEntry;
  isCopied: boolean;
  hasTarget: boolean;
  onReuseResult: (id: string) => void;
  onRecalculate: (id: string) => void;
  onInsertToTarget?: (rawValue: string) => void;
  onCopyRaw: (id: string, value: string) => void;
  onToggleNote: () => void;
  onRemove: (id: string) => void;
}

export const V2Fx570TapeLogRowActions: React.FC<
  V2Fx570TapeLogRowActionsProps
> = ({
  entry,
  isCopied,
  hasTarget,
  onReuseResult,
  onRecalculate,
  onInsertToTarget,
  onCopyRaw,
  onToggleNote,
  onRemove,
}) => {
  const { t } = useV2Translation();
  const insertLabel = t(
    "v2.fx570Calculator.insertLineToTarget",
    "Chèn giá trị vào ô nhập",
  );
  const recalcLabel = t(
    "v2.fx570Calculator.recalculate",
    "Nạp lại để tính lại",
  );
  const reuseLabel = t("v2.fx570Calculator.reuseResult", "Kế thừa kết quả");
  const noteLabel = t("v2.fx570Calculator.editNote", "Ghi chú dòng");
  const copyLabel = t("v2.universalSearch.calculatorCopy", "Sao chép");

  return (
    <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 shrink-0">
      {hasTarget && onInsertToTarget && (
        <AppTooltip
          content={insertLabel}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="h-5 w-5 text-primary"
            onClick={() => onInsertToTarget(entry.rawValue)}
            data-testid={`fx570-log-insert-${entry.seq}`}
            aria-label={insertLabel}
          >
            <ArrowDownLeft className="h-2.5 w-2.5" />
          </V2Button>
        </AppTooltip>
      )}
      <AppTooltip
        content={recalcLabel}
        side={V2PopoverSide.TOP}
        triggerOnFocus={false}
      >
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="h-5 w-5"
          onClick={() => onRecalculate(entry.id)}
          aria-label={recalcLabel}
        >
          <RotateCcw className="h-2.5 w-2.5" />
        </V2Button>
      </AppTooltip>
      <AppTooltip
        content={reuseLabel}
        side={V2PopoverSide.TOP}
        triggerOnFocus={false}
      >
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="h-5 w-5 text-primary"
          onClick={() => onReuseResult(entry.id)}
          aria-label={reuseLabel}
        >
          <CornerDownLeft className="h-2.5 w-2.5" />
        </V2Button>
      </AppTooltip>
      <AppTooltip
        content={noteLabel}
        side={V2PopoverSide.TOP}
        triggerOnFocus={false}
      >
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="h-5 w-5"
          onClick={onToggleNote}
          aria-label={noteLabel}
        >
          <Pencil className="h-2.5 w-2.5" />
        </V2Button>
      </AppTooltip>
      <AppTooltip
        content={copyLabel}
        side={V2PopoverSide.TOP}
        triggerOnFocus={false}
      >
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="h-5 w-5"
          onClick={() => onCopyRaw(entry.id, entry.rawValue)}
          aria-label={copyLabel}
        >
          {isCopied ? (
            <Check className="h-2.5 w-2.5 text-up-fg" />
          ) : (
            <Copy className="h-2.5 w-2.5" />
          )}
        </V2Button>
      </AppTooltip>
      <V2Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="h-5 w-5 text-muted-fg hover:text-destructive"
        onClick={() => onRemove(entry.id)}
        aria-label={t("v2.fx570Calculator.removeLine", "Xóa dòng")}
      >
        <X className="h-2.5 w-2.5" />
      </V2Button>
    </div>
  );
};
