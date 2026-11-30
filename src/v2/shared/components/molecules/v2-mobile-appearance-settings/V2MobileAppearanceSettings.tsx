import * as React from "react";
import {
  V2Button,
  V2Text,
  V2Icon,
  V2LanguageSwitcher,
  Palette,
  Globe,
  Sun,
  Moon,
  Sparkles,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { AppThemeEnum } from "@/core/config/appStore";
import { cn } from "@/v2/shared/utils/cn";
import type { V2MobileAppearanceSettingsProps } from "./V2MobileAppearanceSettings.type";

const MOBILE_THEME_OPTIONS = [
  {
    id: AppThemeEnum.SYSTEM,
    labelKey: "nav.bottom.themeSystem",
    fallback: "Theo hệ thống",
    icon: Palette,
    iconClass: "text-primary",
  },
  {
    id: AppThemeEnum.CLASSIC_LIGHT,
    labelKey: "nav.bottom.themeClassicLight",
    fallback: "Light Classic",
    icon: Sun,
    iconClass: "text-amber-500",
  },
  {
    id: AppThemeEnum.CLASSIC_DARK,
    labelKey: "nav.bottom.themeClassicDark",
    fallback: "Dark Classic",
    icon: Moon,
    iconClass: "text-muted-fg",
  },
  {
    id: AppThemeEnum.SHELL_LIGHT,
    labelKey: "nav.bottom.themeShellLight",
    fallback: "Light Shell",
    icon: Sun,
    iconClass: "text-amber-500",
  },
  {
    id: AppThemeEnum.SHELL_DARK,
    labelKey: "nav.bottom.themeShellDark",
    fallback: "Dark Shell",
    icon: Moon,
    iconClass: "text-muted-fg",
  },
  {
    id: AppThemeEnum.MIDNIGHT,
    labelKey: "nav.bottom.themeMidnight",
    fallback: "Midnight",
    icon: Sparkles,
    iconClass: "text-primary",
  },
];

export const V2MobileAppearanceSettings: React.FC<
  V2MobileAppearanceSettingsProps
> = ({ currentTheme, onThemeChange }) => {
  const { t } = useV2Translation();

  return (
    <div
      data-testid="mobile-appearance-settings"
      className="p-3 rounded-xl bg-card border border-border space-y-3"
    >
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <V2Icon icon={Palette} size={14} className="text-primary" />
          <V2Text variant="caption" weight="semibold">
            {t("nav.bottom.themeStyle", "Giao diện")}
          </V2Text>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {MOBILE_THEME_OPTIONS.map((opt) => {
            const isSelected = currentTheme === opt.id;
            const label = t(opt.labelKey, opt.fallback);
            return (
              <V2Button
                key={opt.id}
                size="xs"
                variant={isSelected ? "secondary" : "ghost"}
                className={cn(
                  "h-7 px-2.5 text-xs border",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border text-muted-fg",
                )}
                leftIcon={
                  <V2Icon icon={opt.icon} size={14} className={opt.iconClass} />
                }
                onClick={() => onThemeChange?.(opt.id)}
                title={label}
              >
                <V2Text variant="caption" className="text-inherit">
                  {label}
                </V2Text>
              </V2Button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border/50 pt-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <V2Icon icon={Globe} size={14} className="text-primary" />
          <V2Text variant="caption" weight="semibold">
            {t("nav.bottom.languageLabel", "Ngôn ngữ")}
          </V2Text>
        </div>
        <V2LanguageSwitcher size="default" />
      </div>
    </div>
  );
};

V2MobileAppearanceSettings.displayName = "V2MobileAppearanceSettings";
