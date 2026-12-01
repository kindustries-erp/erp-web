import * as React from "react";
import { useAppStore, AppThemeEnum } from "@/core/config/appStore";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2Icon,
  Sun,
  Moon,
  Clock,
  Layers,
} from "@/v2/shared/components/atoms/v2-icon";

export interface V2StatusBarUtilitiesProps {
  openTabCount?: number;
}

const DARK_THEMES = new Set<string>([
  AppThemeEnum.CLASSIC_DARK,
  AppThemeEnum.SHELL_DARK,
  AppThemeEnum.MIDNIGHT,
]);

function formatTimeHHMMSS(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

/**
 * Cụm tiện ích bên phải Footer Status Bar:
 * - Số tab đang mở
 * - Giờ hệ thống (HH:mm:ss)
 * - Nút chuyển nhanh Theme (Light/Dark) & Ngôn ngữ (VI/EN)
 */
export const V2StatusBarUtilities: React.FC<V2StatusBarUtilitiesProps> = ({
  openTabCount,
}) => {
  const { t, locale, setLocale } = useV2Translation();
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const [timeText, setTimeText] = React.useState(() =>
    formatTimeHHMMSS(new Date()),
  );

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeText(formatTimeHHMMSS(new Date()));
    }, 1_000);
    return () => clearInterval(timer);
  }, []);

  const isDark =
    DARK_THEMES.has(appTheme) ||
    (appTheme === AppThemeEnum.SYSTEM &&
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);

  const handleToggleTheme = () => {
    setAppTheme(
      isDark ? AppThemeEnum.CLASSIC_LIGHT : AppThemeEnum.CLASSIC_DARK,
    );
  };

  const handleToggleLocale = () => {
    setLocale(locale === "vi" ? "en" : "vi");
  };

  return (
    <div
      data-testid="v2-status-bar-utilities"
      className="flex items-center gap-2.5 text-[11px] leading-none text-[color:var(--status-bar-muted,var(--muted-fg))]"
    >
      {/* 3. Số tab đang mở */}
      {typeof openTabCount === "number" && openTabCount > 0 && (
        <>
          <span
            className="hidden md:inline-flex h-5 items-center gap-1 opacity-80 leading-none"
            title={t("v2.statusBar.openTabsTooltip", "Số tab đang mở")}
          >
            <V2Icon icon={Layers} size={11} aria-hidden="true" />
            <V2Text
              as="span"
              variant="caption"
              className="text-[11px] leading-none tabular-nums"
            >
              {openTabCount} {t("v2.statusBar.tabsUnit", "tabs")}
            </V2Text>
          </span>
          <V2Divider
            orientation="vertical"
            className="hidden md:block h-3 bg-border/60"
          />
        </>
      )}

      {/* 4. Giờ hệ thống */}
      <span
        data-testid="status-bar-clock"
        className="hidden sm:inline-flex h-5 items-center gap-1 opacity-80 leading-none tabular-nums"
      >
        <V2Icon icon={Clock} size={11} aria-hidden="true" />
        <V2Text
          as="span"
          variant="caption"
          className="text-[11px] leading-none tabular-nums"
        >
          {timeText}
        </V2Text>
      </span>

      <V2Divider
        orientation="vertical"
        className="hidden sm:block h-3 bg-border/60"
      />

      {/* 5. Quick Toggle Theme & Ngôn ngữ */}
      <div className="inline-flex h-5 items-center gap-1">
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleToggleTheme}
          aria-label={t(
            "v2.statusBar.toggleTheme",
            "Chuyển giao diện Sáng/Tối",
          )}
          title={
            isDark
              ? t("v2.statusBar.switchToLight", "Chuyển sang giao diện Sáng")
              : t("v2.statusBar.switchToDark", "Chuyển sang giao diện Tối")
          }
          className="h-5 w-5 p-0 inline-flex items-center justify-center rounded text-muted-fg hover:text-foreground hover:bg-surface-hover"
        >
          <V2Icon icon={isDark ? Sun : Moon} size={12} aria-hidden="true" />
        </V2Button>

        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleToggleLocale}
          aria-label={t("v2.statusBar.toggleLocale", "Đổi ngôn ngữ VI/EN")}
          title={t("v2.statusBar.toggleLocale", "Đổi ngôn ngữ VI/EN")}
          className="h-5 px-1.5 inline-flex items-center justify-center rounded leading-none text-[10px] font-semibold uppercase tracking-wide text-muted-fg hover:text-foreground hover:bg-surface-hover"
        >
          <V2Text
            as="span"
            variant="caption"
            className="text-[10px] font-semibold leading-none text-inherit"
          >
            {locale === "vi" ? "VI" : "EN"}
          </V2Text>
        </V2Button>
      </div>
    </div>
  );
};

V2StatusBarUtilities.displayName = "V2StatusBarUtilities";
