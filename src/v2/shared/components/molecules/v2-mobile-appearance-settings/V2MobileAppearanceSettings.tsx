import * as React from "react";
import {
  V2Button,
  V2Text,
  V2Icon,
  Palette,
  Globe,
} from "@/v2/shared/components/atoms";
import { V2LanguageSwitcher } from "../v2-language-switcher";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2MobileAppearanceSettingsProps } from "./V2MobileAppearanceSettings.type";
import { MOBILE_THEME_SECTIONS } from "./V2MobileAppearanceSettings.data";

export const V2MobileAppearanceSettings: React.FC<
  V2MobileAppearanceSettingsProps
> = ({ currentTheme, onThemeChange }) => {
  const { t } = useV2Translation();

  return (
    <div
      data-testid="mobile-appearance-settings"
      className="p-3 rounded-xl bg-card border border-border space-y-3"
    >
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <V2Icon icon={Palette} size={14} className="text-primary" />
          <V2Text variant="caption" weight="semibold">
            {t("nav.bottom.themeStyle", "Giao diện")}
          </V2Text>
        </div>
        {MOBILE_THEME_SECTIONS.map((sec) => (
          <div key={sec.group} className="space-y-1.5">
            {sec.labelKey && (
              <V2Text
                as="p"
                variant="caption"
                color="muted"
                weight="semibold"
                className="text-[10px] uppercase tracking-wider text-muted-fg/75"
              >
                {t(sec.labelKey, sec.fallback ?? "")}
              </V2Text>
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              {sec.items.map((opt) => {
                const isSelected = currentTheme === opt.id;
                const label = t(opt.labelKey, opt.fallback);
                return (
                  <V2Button
                    key={opt.id}
                    size="xs"
                    variant={isSelected ? "secondary" : "ghost"}
                    className={cn(
                      "min-h-[44px] sm:min-h-[32px] h-11 sm:h-8 px-3 sm:px-2.5 text-sm sm:text-xs border touch-manipulation active:scale-[0.98]",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border text-muted-fg",
                    )}
                    leftIcon={
                      <V2Icon
                        icon={opt.icon}
                        size={14}
                        className={opt.iconClass}
                      />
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
        ))}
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
