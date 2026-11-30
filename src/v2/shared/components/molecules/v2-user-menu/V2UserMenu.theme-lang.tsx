import * as React from "react";
import {
  useAppStore,
  AppThemeEnum,
  type AppTheme,
} from "@/core/config/appStore";
import { useT } from "@/core/i18n";
import { cn } from "@/v2/shared/utils/cn";
import { getActiveSystemLanguages } from "@/core/config/languages";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Icon, Check } from "@/v2/shared/components/atoms/v2-icon";

export const THEMES: { value: AppTheme; labelKey: string }[] = [
  { value: AppThemeEnum.SYSTEM, labelKey: "nav.bottom.themeSystem" },
  {
    value: AppThemeEnum.CLASSIC_LIGHT,
    labelKey: "nav.bottom.themeClassicLight",
  },
  { value: AppThemeEnum.CLASSIC_DARK, labelKey: "nav.bottom.themeClassicDark" },
  { value: AppThemeEnum.SHELL_LIGHT, labelKey: "nav.bottom.themeShellLight" },
  { value: AppThemeEnum.SHELL_DARK, labelKey: "nav.bottom.themeShellDark" },
  { value: AppThemeEnum.MIDNIGHT, labelKey: "nav.bottom.themeMidnight" },
];

export const V2UserMenuThemeList: React.FC<{
  themes: typeof THEMES;
}> = ({ themes }) => {
  const { appTheme, setAppTheme } = useAppStore();
  const t = useT();

  return (
    <div className="ml-7 mr-1 my-1 flex flex-col gap-1 p-1 rounded-xl bg-muted/40 dark:bg-white/[0.03] border border-border/40 dark:border-white/[0.04]">
      {themes.map((opt) => {
        const isActive = appTheme === opt.value;
        return (
          <V2Button
            key={opt.value}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setAppTheme(opt.value)}
            className={cn(
              "w-full h-auto justify-between px-3 py-2 text-xs rounded-lg text-left",
              isActive
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50",
            )}
          >
            <V2Text as="span" variant="caption" className="text-inherit">
              {t(opt.labelKey)}
            </V2Text>
            {isActive && (
              <V2Icon
                icon={Check}
                size={14}
                className="text-primary shrink-0"
              />
            )}
          </V2Button>
        );
      })}
    </div>
  );
};

export const V2UserMenuLangList: React.FC = () => {
  const { locale, setLocale } = useAppStore();

  return (
    <div className="ml-7 mr-1 my-1 flex flex-col gap-1 p-1 rounded-xl bg-muted/40 dark:bg-white/[0.03] border border-border/40 dark:border-white/[0.04]">
      {getActiveSystemLanguages().map((opt) => {
        const isActive = locale === opt.code;
        return (
          <V2Button
            key={opt.code}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setLocale(opt.code as "vi" | "en")}
            className={cn(
              "w-full h-auto justify-between px-3 py-2 text-xs rounded-lg text-left",
              isActive
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50",
            )}
          >
            <span className="flex items-center gap-2">
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.flag}
              </V2Text>
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.nativeName}
              </V2Text>
            </span>
            {isActive && (
              <V2Icon
                icon={Check}
                size={14}
                className="text-primary shrink-0"
              />
            )}
          </V2Button>
        );
      })}
    </div>
  );
};

export const V2UserMenuDesktopSubPanel: React.FC<{
  subMenu: "appearance" | "language";
}> = ({ subMenu }) => {
  const { appTheme, setAppTheme, locale, setLocale } = useAppStore();
  const t = useT();

  return (
    <div className="w-44 p-1.5 border-l border-[color:var(--border)]">
      <V2Text
        as="p"
        variant="caption"
        color="muted"
        weight="medium"
        className="px-2.5 py-1.5 text-[10px] uppercase tracking-wide"
      >
        {subMenu === "appearance"
          ? t("nav.bottom.themeStyle")
          : t("nav.bottom.languageLabel")}
      </V2Text>
      {subMenu === "appearance" &&
        THEMES.map((opt) => (
          <V2Button
            key={opt.value}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setAppTheme(opt.value)}
            className={cn(
              "w-full h-auto justify-between px-2.5 py-1.5 text-xs rounded-lg text-left",
              appTheme === opt.value
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50 font-normal",
            )}
          >
            <V2Text as="span" variant="caption" className="text-inherit">
              {t(opt.labelKey)}
            </V2Text>
            {appTheme === opt.value && (
              <V2Icon icon={Check} size={12} className="text-primary" />
            )}
          </V2Button>
        ))}
      {subMenu === "language" &&
        getActiveSystemLanguages().map((opt) => (
          <V2Button
            key={opt.code}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setLocale(opt.code as "vi" | "en")}
            className={cn(
              "w-full h-auto justify-between px-2.5 py-1.5 text-xs rounded-lg text-left",
              locale === opt.code
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50 font-normal",
            )}
          >
            <span className="flex items-center gap-1.5">
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.flag}
              </V2Text>
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.nativeName}
              </V2Text>
            </span>
            {locale === opt.code && (
              <V2Icon icon={Check} size={12} className="text-primary" />
            )}
          </V2Button>
        ))}
    </div>
  );
};
