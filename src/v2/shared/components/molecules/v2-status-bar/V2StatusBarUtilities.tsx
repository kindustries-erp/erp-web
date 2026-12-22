import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { formatV2FooterDateTime } from "@/v2/shared/utils/v2TimezoneHelper";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { useV2TabShortcuts } from "@/v2/shared/hooks/useV2TabShortcuts";
import { V2StatusBarCalculatorButton } from "./V2StatusBarCalculatorButton";
import { V2StatusBarClock } from "./V2StatusBarClock";
import { V2StatusBarTabCountTrigger } from "./V2StatusBarTabCountTrigger";
import { V2StatusBarTabsPopover } from "./V2StatusBarTabsPopover";
import { V2StatusBarThemeLangControls } from "./V2StatusBarThemeLangControls";
import type { V2StatusBarTabHandlers } from "./V2StatusBar.type";

export interface V2StatusBarUtilitiesProps extends V2StatusBarTabHandlers {
  openTabCount?: number;
  timezone?: string;
  renderClock?: (clockNode: React.ReactNode) => React.ReactNode;
  endActions?: React.ReactNode;
}

/**
 * Cụm tiện ích bên phải Footer Status Bar:
 * - Số tab đang mở
 * - Popover chọn Theme & Ngôn ngữ (VI/EN)
 * - Ngày tháng năm & Giờ hệ thống (theo ngôn ngữ & timezone)
 * - Nút thông báo (nếu có endActions khi ẩn TabBar)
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
  endActions,
}) => {
  const { locale } = useV2Translation();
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

  const resolvedTabCount = tabs?.length ?? openTabCount;
  const hasTabsList = Boolean(tabs && tabs.length > 0);
  const [tabsOpen, setTabsOpen] = React.useState(false);
  const toggleTabsPopover = React.useCallback(() => {
    if (hasTabsList) setTabsOpen((prev) => !prev);
  }, [hasTabsList]);
  useV2TabShortcuts({
    enabled: true,
    onOpenTabs: toggleTabsPopover,
    onToggleTabBar,
  });

  return (
    <div
      data-testid="v2-status-bar-utilities"
      className="flex items-center gap-1.5 text-[11px] leading-none text-[color:var(--status-bar-muted,var(--muted-fg))]"
    >
      {/* 1. Số tab đang mở & Popover danh sách tab */}
      {typeof resolvedTabCount === "number" && resolvedTabCount > 0 && (
        <>
          {hasTabsList ? (
            <V2StatusBarTabsPopover
              trigger={
                <V2StatusBarTabCountTrigger
                  count={resolvedTabCount}
                  hasTabsList={hasTabsList}
                />
              }
              tabs={tabs!}
              activeTabId={activeTabId}
              showTabBar={showTabBar}
              onToggleTabBar={onToggleTabBar}
              onTabSelect={onTabSelect}
              onTabClose={onTabClose}
              onTabPinToggle={onTabPinToggle}
              onTabOpenExternal={onTabOpenExternal}
              open={tabsOpen}
              onOpenChange={setTabsOpen}
            />
          ) : (
            <V2StatusBarTabCountTrigger
              count={resolvedTabCount}
              hasTabsList={hasTabsList}
            />
          )}
          <V2Divider
            orientation="vertical"
            className="hidden md:block h-3 bg-border/60"
          />
        </>
      )}

      {/* 2. Nút mở nhanh máy tính Casio fx-570ES */}
      <V2StatusBarCalculatorButton />

      <V2Divider orientation="vertical" className="h-3 bg-border/60" />

      {/* 3. Popover chọn Theme & Ngôn ngữ */}
      <V2StatusBarThemeLangControls />

      <V2Divider orientation="vertical" className="h-3 bg-border/60" />

      {/* 3. Ngày tháng năm & Giờ hệ thống */}
      <V2StatusBarClock
        dateText={dateTime.dateText}
        timeText={dateTime.timeText}
        offsetLabel={dateTime.offsetLabel}
        effectiveTimezone={dateTime.effectiveTimezone}
        isSystem={dateTime.isSystem}
        hasTrigger={Boolean(renderClock)}
        renderClock={renderClock}
      />

      {/* 4. Nút thông báo (ngoài cùng bên phải khi ẩn TabBar) */}
      {endActions && (
        <>
          <V2Divider
            orientation="vertical"
            className="hidden sm:block h-3 bg-border/60"
          />
          <div
            data-testid="status-bar-bell-actions"
            className="hidden sm:flex items-center gap-1 flex-shrink-0"
          >
            {endActions}
          </div>
        </>
      )}
    </div>
  );
};

V2StatusBarUtilities.displayName = "V2StatusBarUtilities";
