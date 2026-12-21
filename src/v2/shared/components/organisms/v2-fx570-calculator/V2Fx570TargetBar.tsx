import * as React from "react";
import { ArrowDownLeft, Check, X } from "lucide-react";
import { AppTooltip, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { Fx570InsertTarget } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";

export interface V2Fx570TargetBarProps {
  target: Fx570InsertTarget;
  canInsert: boolean;
  inserted: boolean;
  onInsert: () => void;
  onClearTarget: () => void;
}

/**
 * Thanh hiển thị ô nhập số đích đang liên kết với fx-570ES cùng nút Chèn kết quả
 * (Ctrl/Cmd + Enter).
 */
export const V2Fx570TargetBar: React.FC<V2Fx570TargetBarProps> = ({
  target,
  canInsert,
  inserted,
  onInsert,
  onClearTarget,
}) => {
  const { t } = useV2Translation();
  const resolvedLabel =
    target.label?.trim() ||
    t("v2.fx570Calculator.defaultTargetLabel", "Ô nhập số");

  return (
    <div
      data-testid="fx570-target-bar"
      className="flex items-center justify-between gap-1.5 rounded-md bg-primary/10 px-2 py-1"
    >
      <div className="flex items-center gap-1 min-w-0 flex-1">
        <V2Text
          as="span"
          variant="caption"
          truncate
          className="text-[11px] font-medium text-primary"
        >
          {t("v2.fx570Calculator.targetPrefix", "Đích:")} {resolvedLabel}
        </V2Text>
        <AppTooltip
          content={t("v2.fx570Calculator.unlinkTarget", "Hủy liên kết ô nhập")}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onClearTarget}
            data-testid="fx570-clear-target-btn"
            aria-label={t(
              "v2.fx570Calculator.unlinkTarget",
              "Hủy liên kết ô nhập",
            )}
            className="h-4 w-4 shrink-0 text-primary/70 hover:text-primary border-0 shadow-none"
          >
            <X className="h-3 w-3" />
          </V2Button>
        </AppTooltip>
      </div>

      <V2Button
        type="button"
        variant="default"
        size="xs"
        disabled={!canInsert}
        onClick={onInsert}
        data-testid="fx570-insert-to-target-btn"
        className="h-6 px-2 gap-1 text-[11px] font-semibold shrink-0 border-0 shadow-none"
      >
        {inserted ? (
          <>
            <Check className="h-3 w-3" />
            {t("v2.fx570Calculator.insertedBtn", "Đã chèn")}
          </>
        ) : (
          <>
            <ArrowDownLeft className="h-3 w-3" />
            {t("v2.fx570Calculator.insertBtn", "Chèn vào ô")}
          </>
        )}
      </V2Button>
    </div>
  );
};
