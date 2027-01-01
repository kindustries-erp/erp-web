import * as React from "react";
import { Plus } from "lucide-react";
import {
  AppTooltip,
  V2Button,
  V2Kbd,
  V2Text,
} from "@/v2/shared/components/atoms";
import {
  formatV2ShortcutLabel,
  isV2MacPlatform,
  V2_FX570_SHORTCUTS,
} from "@/v2/shared/constants";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { FX570_SLOTS } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import {
  getFx570MiniViewStatus,
  openNewFx570Calculator,
} from "@/v2/shared/utils/fx570Launcher";

/** Nút mở thêm máy tính; mờ đi khi đã đủ số máy tối đa. */
export const V2Fx570AddButton: React.FC = () => {
  const { t } = useV2Translation();
  const canOpenNew = useV2MiniViewStore(
    (s) => getFx570MiniViewStatus(s.entries).canOpenNew,
  );
  const label = canOpenNew
    ? t("v2.fx570Calculator.openNew", "Mở thêm máy tính")
    : t("v2.fx570Calculator.openNewLimit", {
        defaultValue: "Đã mở tối đa {{max}} máy tính",
        max: FX570_SLOTS.length,
      });

  return (
    <AppTooltip
      content={
        <V2Text
          as="span"
          className="inline-flex items-center gap-1.5 text-inherit"
        >
          {label}
          {canOpenNew && (
            <V2Kbd
              keys={formatV2ShortcutLabel(
                V2_FX570_SHORTCUTS.openNew,
                isV2MacPlatform(),
              )}
            />
          )}
        </V2Text>
      }
      side={V2PopoverSide.TOP}
      triggerOnFocus={false}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="h-5 w-5"
        disabled={!canOpenNew}
        onClick={() =>
          openNewFx570Calculator(
            t("v2.fx570Calculator.title", "CASIO fx-570ES"),
          )
        }
        data-testid="fx570-open-new-btn"
        aria-label={label}
      >
        <Plus className="h-3 w-3" />
      </V2Button>
    </AppTooltip>
  );
};

V2Fx570AddButton.displayName = "V2Fx570AddButton";
