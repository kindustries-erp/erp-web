import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { Calculator, V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Kbd } from "@/v2/shared/components/atoms/v2-kbd";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import {
  formatV2ShortcutLabel,
  isV2MacPlatform,
  V2_FX570_SHORTCUTS,
} from "@/v2/shared/constants";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { cn } from "@/v2/shared/utils/cn";
import {
  getFx570MiniViewStatus,
  toggleFx570Calculator,
} from "@/v2/shared/utils/fx570Launcher";

/**
 * Nút biểu tượng máy tính Casio fx-570ES trên Footer Status Bar:
 * bấm để mở mới, bật lại mọi máy đã thu hoặc thu hết về dock góc dưới phải.
 */
export const V2StatusBarCalculatorButton: React.FC = () => {
  const { t } = useV2Translation();
  const miniViewEntries = useV2MiniViewStore((s) => s.entries);
  const calcStatus = React.useMemo(
    () => getFx570MiniViewStatus(miniViewEntries),
    [miniViewEntries],
  );
  const calcTooltip = calcStatus.isMinimized
    ? t("v2.statusBar.restoreCalculators", {
        defaultValue: "Bật lại {{count}} máy tính đang ẩn",
        count: calcStatus.count,
      })
    : t("v2.statusBar.openCalculator", "Máy tính khoa học fx-570ES");

  return (
    <AppTooltip
      content={
        <V2Text
          as="span"
          className="inline-flex items-center gap-1.5 text-inherit"
        >
          {calcTooltip}
          <V2Kbd
            keys={formatV2ShortcutLabel(
              V2_FX570_SHORTCUTS.toggle,
              isV2MacPlatform(),
            )}
          />
          {calcStatus.isMinimized &&
            calcStatus.count > 1 &&
            t("v2.statusBar.restoreLatestCalculator", "bật máy gần nhất")}
        </V2Text>
      }
      side={V2PopoverSide.TOP}
      triggerOnFocus={false}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        data-testid="status-bar-calculator-btn"
        aria-label={calcTooltip}
        aria-pressed={calcStatus.isOpen}
        onClick={() =>
          toggleFx570Calculator(t("v2.fx570Calculator.title", "CASIO fx-570ES"))
        }
        className={cn(
          "relative h-5 w-5 p-0 inline-flex items-center justify-center rounded hover:bg-surface-hover",
          calcStatus.isOpen
            ? "text-primary bg-primary/10"
            : calcStatus.isMinimized
              ? "text-primary"
              : "text-muted-fg hover:text-foreground",
        )}
      >
        <V2Icon icon={Calculator} size={12} aria-hidden="true" />
        {calcStatus.exists && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-0.5 right-0.5 h-1 w-1 rounded-full",
              calcStatus.isPinned ? "bg-warn-fg" : "bg-primary",
            )}
          />
        )}
      </V2Button>
    </AppTooltip>
  );
};

V2StatusBarCalculatorButton.displayName = "V2StatusBarCalculatorButton";
