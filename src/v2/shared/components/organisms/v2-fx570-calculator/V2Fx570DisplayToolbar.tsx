import * as React from "react";
import { Check, Copy, History, Keyboard } from "lucide-react";
import {
  AppTooltip,
  V2Badge,
  V2Button,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { cn } from "@/v2/shared/utils/cn";
import type { Fx570AngleMode } from "./fx570Calculator.type";
import { V2Fx570AddButton } from "./V2Fx570AddButton";

export interface V2Fx570DisplayToolbarProps {
  angleMode: Fx570AngleMode;
  shiftActive: boolean;
  keypadVisible: boolean;
  historyOpen: boolean;
  historyCount: number;
  memory: number;
  formattedAns: string;
  canCopy: boolean;
  copiedResult: boolean;
  onCycleAngleMode: () => void;
  onToggleKeypad: () => void;
  onToggleHistory: () => void;
  onCopyResult: () => void;
}

export const V2Fx570DisplayToolbar: React.FC<V2Fx570DisplayToolbarProps> = ({
  angleMode,
  shiftActive,
  keypadVisible,
  historyOpen,
  historyCount,
  memory,
  formattedAns,
  canCopy,
  copiedResult,
  onCycleAngleMode,
  onToggleKeypad,
  onToggleHistory,
  onCopyResult,
}) => {
  const { t } = useV2Translation();
  const historyLabel = historyOpen
    ? t("v2.fx570Calculator.hideHistory", "Thu gọn lịch sử")
    : t("v2.fx570Calculator.showHistory", "Mở rộng lịch sử bên phải");

  return (
    <div className="flex items-center justify-between gap-1">
      <div className="flex items-center gap-1 flex-wrap">
        {shiftActive && (
          <V2Badge
            variant="secondary"
            className="h-4 px-1 text-[9px] font-bold bg-warn-bg text-warn-fg border-0"
          >
            S
          </V2Badge>
        )}
        <V2Button
          type="button"
          variant="secondary"
          size="xs"
          onClick={onCycleAngleMode}
          data-testid="fx570-angle-mode-btn"
          className="h-4 px-1.5 text-[9px] font-mono font-semibold border-0"
        >
          {angleMode}
        </V2Button>
        {memory !== 0 && (
          <V2Badge
            variant="secondary"
            className="h-4 px-1 text-[9px] font-mono text-primary bg-primary/15 border-0"
          >
            M
          </V2Badge>
        )}
        <V2Text
          as="span"
          variant="caption"
          color="muted"
          className="text-[10px] font-mono tabular-nums"
        >
          Ans={formattedAns}
        </V2Text>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <V2Fx570AddButton />
        <AppTooltip
          content={historyLabel}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant={historyOpen ? "secondary" : "ghost"}
            size="xs"
            className={cn(
              "h-5 px-1.5 gap-1 text-[10px] font-mono",
              historyOpen && "text-primary bg-primary/15",
            )}
            onClick={onToggleHistory}
            data-testid="fx570-toggle-history-btn"
            aria-pressed={historyOpen}
            aria-label={historyLabel}
          >
            <History className="h-3 w-3" />
            {historyCount > 0 && (
              <V2Text as="span" variant="caption" color="inherit">
                {historyCount}
              </V2Text>
            )}
          </V2Button>
        </AppTooltip>

        <AppTooltip
          content={
            keypadVisible
              ? t("v2.fx570Calculator.hideKeypad", "Thu gọn bàn phím")
              : t("v2.fx570Calculator.showKeypad", "Hiện bàn phím")
          }
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant={keypadVisible ? "ghost" : "secondary"}
            size="icon-xs"
            className="h-5 w-5"
            onClick={onToggleKeypad}
            aria-label={
              keypadVisible
                ? t("v2.fx570Calculator.hideKeypad", "Thu gọn bàn phím")
                : t("v2.fx570Calculator.showKeypad", "Hiện bàn phím")
            }
          >
            <Keyboard className="h-3 w-3" />
          </V2Button>
        </AppTooltip>

        <AppTooltip
          content={t("v2.universalSearch.calculatorCopy", "Sao chép")}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="h-5 w-5"
            disabled={!canCopy}
            onClick={onCopyResult}
            data-testid="fx570-copy-result-btn"
            aria-label={t("v2.universalSearch.calculatorCopy", "Sao chép")}
          >
            {copiedResult ? (
              <Check className="h-3 w-3 text-up-fg" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </V2Button>
        </AppTooltip>
      </div>
    </div>
  );
};
