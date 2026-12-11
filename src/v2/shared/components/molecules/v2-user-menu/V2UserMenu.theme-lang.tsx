import * as React from "react";
import { useAppStore } from "@/core/config/appStore";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useT } from "@/core/i18n";
import { cn } from "@/v2/shared/utils/cn";
import { getActiveSystemLanguages } from "@/core/config/languages";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Icon, Check } from "@/v2/shared/components/atoms/v2-icon";
import { THEMES } from "./V2UserMenu.themes";
import { V2UserMenuThemeSections } from "./V2UserMenu.theme-sections";

export { THEMES };

export const V2UserMenuThemeList: React.FC<{
  themes?: typeof THEMES;
}> = () => {
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const t = useT();

  return (
    <div className="ml-7 mr-1 my-1 flex flex-col gap-0.5 p-1.5 rounded-xl bg-muted/40 dark:bg-white/[0.03] border border-border/40 dark:border-white/[0.04]">
      <V2UserMenuThemeSections
        appTheme={appTheme}
        onSelect={setAppTheme}
        t={t}
        compact={false}
      />
    </div>
  );
};

export const V2UserMenuLangList: React.FC = () => {
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const setV2Locale = useV2LocaleStore((s) => s.setLocale);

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
            onClick={() => {
              const nextLocale = opt.code as "vi" | "en";
              setLocale(nextLocale);
              setV2Locale(nextLocale);
            }}
            className={cn(
              "w-full h-auto min-h-[44px] justify-between px-3 py-2 text-xs rounded-lg text-left touch-manipulation",
              isActive
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50",
            )}
          >
            <div className="flex items-center gap-2">
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.flag}
              </V2Text>
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.nativeName}
              </V2Text>
            </div>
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
  standalone?: boolean;
}> = ({ subMenu, standalone = false }) => {
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const setV2Locale = useV2LocaleStore((s) => s.setLocale);
  const t = useT();

  return (
    <div
      className={
        standalone
          ? "w-full max-h-[420px] overflow-y-auto p-1.5"
          : "w-52 max-h-[420px] overflow-y-auto p-1.5 border-l border-[color:var(--border)]"
      }
    >
      <V2Text
        as="p"
        variant="caption"
        color="muted"
        weight="medium"
        className="px-2.5 py-1.5 text-2xs uppercase tracking-wide"
      >
        {subMenu === "appearance"
          ? t("nav.bottom.themeStyle")
          : t("nav.bottom.languageLabel")}
      </V2Text>
      {subMenu === "appearance" && (
        <V2UserMenuThemeSections
          appTheme={appTheme}
          onSelect={setAppTheme}
          t={t}
          compact={true}
        />
      )}
      {subMenu === "language" &&
        getActiveSystemLanguages().map((opt) => (
          <V2Button
            key={opt.code}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              const nextLocale = opt.code as "vi" | "en";
              setLocale(nextLocale);
              setV2Locale(nextLocale);
            }}
            className={cn(
              "w-full h-auto justify-between px-2.5 py-1.5 text-xs rounded-lg text-left",
              locale === opt.code
                ? "bg-primary/10 text-primary font-semibold"
                : "text-foreground/80 hover:bg-accent/50 font-normal",
            )}
          >
            <div className="flex items-center gap-1.5">
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.flag}
              </V2Text>
              <V2Text as="span" variant="caption" className="text-inherit">
                {opt.nativeName}
              </V2Text>
            </div>
            {locale === opt.code && (
              <V2Icon icon={Check} size={12} className="text-primary" />
            )}
          </V2Button>
        ))}
    </div>
  );
};
