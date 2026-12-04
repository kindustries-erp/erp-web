import * as React from "react";
import { useAppStore } from "@/core/config/appStore";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { formatV2FooterDateTime } from "@/v2/shared/utils/v2TimezoneHelper";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2Icon,
  Sun,
  Moon,
  Layers,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2StatusBarClock } from "./V2StatusBarClock";
import { V2StatusBarTabsPopover } from "./V2StatusBarTabsPopover";
import type { V2StatusBarTabHandlers } from "./V2StatusBar.type";
import {
  isAppThemeDark,
  resolveToggledAppTheme,
} from "./V2StatusBarUtilities.helper";

export interface V2StatusBarUtilitiesProps extends V2StatusBarTabHandlers {
  openTabCount?: number;
  timezone?: string;
  renderClock?: (clockNode: React.ReactNode) => React.ReactNode;
}

/**
 * Cụm tiện ích bên phải Footer Status Bar:
 * - Số tab đang mở
 * - Nút chuyển nhanh Theme (Light/Dark) & Ngôn ngữ (VI/EN)
 * - Ngày tháng năm & Giờ hệ thống (ngoài cùng bên phải, theo ngôn ngữ & timezone)
 */
export const V2StatusBarUtilities: React.FC<V2StatusBarUtilitiesProps> = ({
  openTabCount,
  tabs,
  activeTabId,
  showTabBar,
  onToggleTabBar,
  onTabSelect,
  onTabClose,
  onTabPinToggle,
  onTabOpenExternal,
  timezone,
  renderClock,
}) => {
  const { t, locale, setLocale } = useV2Translation();
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const configuredTimezone = useV2UiSettingsStore((s) => s.timezone);
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1_000);
    return () => clearInterval(timer);
  }, []);

  const activeTimezone = timezone ?? configuredTimezone;
  const dateTime = React.useMemo(
    () => formatV2FooterDateTime(now, locale, activeTimezone),
    [now, locale, activeTimezone],
  );

  const isDark = isAppThemeDark(appTheme);

  const handleToggleTheme = () => {
    setAppTheme(resolveToggledAppTheme(appTheme, isDark));
  };

  const handleToggleLocale = () => {
    setLocale(locale === "vi" ? "en" : "vi");
  };

  const resolvedTabCount = tabs?.length ?? openTabCount;
  const hasTabsList = Boolean(tabs && tabs.length > 0);
  const tabCountTrigger = (
    <V2Button
      type="button"
      variant="ghost"
      size="xs"
      data-testid="status-bar-tabs-trigger"
      disabled={!hasTabsList}
      title={t("v2.statusBar.openTabsTooltip", "Quản lý danh sách tab đang mở")}
      className={
        hasTabsList
          ? "hidden md:inline-flex h-5 items-center gap-1 opacity-85 hover:opacity-100 hover:text-foreground hover:bg-surface-hover rounded px-1.5 -mx-1 cursor-pointer transition-colors leading-none"
          : "hidden md:inline-flex h-5 items-center gap-1 opacity-80 leading-none px-0 cursor-default disabled:opacity-80"
      }
    >
      <V2Icon icon={Layers} size={11} aria-hidden="true" />
      <V2Text
        as="span"
        variant="caption"
        className="text-[11px] leading-none tabular-nums text-inherit"
      >
        {resolvedTabCount} {t("v2.statusBar.tabsUnit", "tabs")}
      </V2Text>
    </V2Button>
  );

  return (
    <div
      data-testid="v2-status-bar-utilities"
      className="flex items-center gap-2.5 text-[11px] leading-none text-[color:var(--status-bar-muted,var(--muted-fg))]"
    >
      {/* 1. Số tab đang mở & Popover danh sách tab */}
      {typeof resolvedTabCount === "number" && resolvedTabCount > 0 && (
        <>
          {hasTabsList ? (
            <V2StatusBarTabsPopover
              trigger={tabCountTrigger}
              tabs={tabs!}
              activeTabId={activeTabId}
              showTabBar={showTabBar}
              onToggleTabBar={onToggleTabBar}
              onTabSelect={onTabSelect}
              onTabClose={onTabClose}
              onTabPinToggle={onTabPinToggle}
              onTabOpenExternal={onTabOpenExternal}
            />
          ) : (
            tabCountTrigger
          )}
          <V2Divider
            orientation="vertical"
            className="hidden md:block h-3 bg-border/60"
          />
        </>
      )}

      {/* 2. Quick Toggle Theme & Ngôn ngữ */}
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

      <V2Divider orientation="vertical" className="h-3 bg-border/60" />

      {/* 3. Ngày tháng năm & Giờ hệ thống (ngoài cùng bên phải) */}
      <V2StatusBarClock
        dateText={dateTime.dateText}
        timeText={dateTime.timeText}
        offsetLabel={dateTime.offsetLabel}
        effectiveTimezone={dateTime.effectiveTimezone}
        isSystem={dateTime.isSystem}
        hasTrigger={Boolean(renderClock)}
        renderClock={renderClock}
      />
    </div>
  );
};

V2StatusBarUtilities.displayName = "V2StatusBarUtilities";
