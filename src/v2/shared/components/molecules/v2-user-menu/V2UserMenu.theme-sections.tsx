import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2Icon,
  Check,
  Palette,
  Sun,
  Moon,
  Sparkles,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2ThemeGroup } from "@/v2/shared/theme";
import { AppThemeEnum } from "@/core/config/appStore";
import { THEME_SECTIONS, type V2UserMenuThemeItem } from "./V2UserMenu.themes";

export const V2UserMenuThemeSections: React.FC<{
  appTheme: string;
  onSelect: (theme: V2UserMenuThemeItem["value"]) => void;
  t: (key: string) => string;
  compact: boolean;
}> = ({ appTheme, onSelect, t, compact }) => (
  <>
    {THEME_SECTIONS.map((sec, idx) => (
      <React.Fragment key={sec.group}>
        {idx > 0 && (
          <V2Divider orientation="horizontal" className="my-1 opacity-60" />
        )}
        {sec.labelKey && (
          <V2Text
            as="p"
            variant="caption"
            color="muted"
            weight="semibold"
            className={cn(
              "text-[10px] uppercase tracking-wider text-muted-fg/75 select-none",
              compact ? "px-2.5 pt-1.5 pb-0.5" : "px-3 pt-1.5 pb-0.5",
            )}
          >
            {t(sec.labelKey)}
          </V2Text>
        )}
        {sec.items.map((opt) => {
          const isActive = appTheme === opt.value;
          const ItemIcon =
            opt.value === AppThemeEnum.SYSTEM
              ? Palette
              : opt.value === AppThemeEnum.MIDNIGHT
                ? Sparkles
                : sec.group === V2ThemeGroup.LIGHT
                  ? Sun
                  : Moon;
          const iconClass =
            opt.value === AppThemeEnum.SYSTEM ||
            opt.value === AppThemeEnum.MIDNIGHT
              ? "text-primary"
              : sec.group === V2ThemeGroup.LIGHT
                ? "text-warn-fg"
                : "text-muted-fg";
          return (
            <V2Button
              key={opt.value}
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onSelect(opt.value)}
              className={cn(
                "w-full h-auto justify-between text-xs rounded-lg text-left",
                compact
                  ? "px-2.5 py-1.5"
                  : "min-h-[44px] px-3 py-2 touch-manipulation",
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-foreground/85 hover:bg-accent/50 font-normal",
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <V2Icon
                  icon={ItemIcon}
                  size={13}
                  className={cn("shrink-0", iconClass)}
                />
                <V2Text
                  as="span"
                  variant="caption"
                  truncate
                  className="text-inherit"
                >
                  {t(opt.labelKey)}
                </V2Text>
              </div>
              {isActive && (
                <V2Icon
                  icon={Check}
                  size={compact ? 12 : 14}
                  className="text-primary shrink-0"
                />
              )}
            </V2Button>
          );
        })}
      </React.Fragment>
    ))}
  </>
);
