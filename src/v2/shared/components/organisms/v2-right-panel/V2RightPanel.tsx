import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2PopoverSide } from "@/v2/shared/types";
import { V2Topbar } from "../../molecules/v2-topbar";
import { V2Breadcrumb } from "../../molecules/v2-breadcrumb";
import { V2TabBar, V2TabBarVariant } from "../../molecules/v2-tab-bar";
import { V2StatusBar } from "../../molecules/v2-status-bar";
import { V2SelectionSummaryFooter } from "../../molecules/v2-selection-summary";
import { V2QuickSearch } from "../../molecules/v2-quick-search";
import { V2ImpersonationBanner } from "../../molecules/v2-impersonation-banner";
import {
  V2TabBarPosition,
  V2RightPanelVariant,
  type V2RightPanelProps,
} from "./V2RightPanel.type";

export const V2RightPanel: React.FC<V2RightPanelProps> = ({
  breadcrumbs,
  branchName,
  companyName,
  logoUrl,
  onSearchClick,
  onBranchClick,
  topbarActions,
  tabs,
  activeTabId,
  onTabSelect,
  onTabClose,
  onTabPinToggle,
  onTabOpenExternal,
  onTabsReorder,
  onTabContextMenu,
  contentClassName,
  renderClock,
  hideTopbarUtilities = false,
  tabBarPosition = V2TabBarPosition.TOP,
  showTabBar = true,
  onToggleTabBar,
  variant = V2RightPanelVariant.FLOATING,
  children,
  className,
  ...props
}) => {
  const hasTabs = Boolean(tabs && tabs.length > 0);
  const showVisibleTabBar = hasTabs && showTabBar;
  const isBottomTabBar = tabBarPosition === V2TabBarPosition.BOTTOM;
  const isSeamless = variant === V2RightPanelVariant.SEAMLESS;
  const hasBottomTabBar = isBottomTabBar && showVisibleTabBar;
  // Trang chủ không phải tab nên lúc mới đăng nhập tabs rỗng. Theme Modern
  // (hideTopbarUtilities) không có V2Topbar, đồng hồ/chuông chỉ nằm ở footer.
  const showStatusBar = hasTabs || hideTopbarUtilities;

  React.useEffect(() => {
    const root = document.documentElement;
    if (hasBottomTabBar) root.setAttribute("data-v2-bottom-tabbar", "true");
    else root.removeAttribute("data-v2-bottom-tabbar");
    return () => root.removeAttribute("data-v2-bottom-tabbar");
  }, [hasBottomTabBar]);
  const showFooterUtilitiesFallback =
    hasTabs && !showTabBar && !isBottomTabBar && !hideTopbarUtilities;

  // Quick action slot on the right side of the Top TabBar
  const topBarExtra = React.useMemo(
    () => (
      <div className="flex items-center gap-2 flex-shrink-0">
        <V2ImpersonationBanner />
        {onSearchClick && <V2QuickSearch onClick={onSearchClick} />}
      </div>
    ),
    [onSearchClick],
  );

  // Compact quick search moved to Footer statusActions when TabBar is hidden on Sidebar themes
  const footerStatusActions = React.useMemo(() => {
    if (!showFooterUtilitiesFallback || !onSearchClick) return undefined;
    return (
      <div
        data-testid="status-bar-fallback-actions"
        className="hidden sm:flex items-center gap-1.5 flex-shrink-0"
      >
        <V2ImpersonationBanner compact />
        <V2QuickSearch
          onClick={onSearchClick}
          className="h-5 px-1.5 text-[10px]"
        />
      </div>
    );
  }, [showFooterUtilitiesFallback, onSearchClick]);

  // Bell icon moved to outermost right of Footer (to the right of clock)
  const footerEndActions = React.useMemo(() => {
    if (!topbarActions) return undefined;
    return (
      <div className="hidden sm:inline-flex items-center flex-shrink-0 [&_button]:h-5 [&_button]:w-5 [&_svg]:h-3 [&_svg]:w-3 [&_.v2-notif-dot]:top-0.5 [&_.v2-notif-dot]:right-0.5 [&_.v2-notif-dot]:h-1.5 [&_.v2-notif-dot]:w-1.5 [&_.v2-notif-dot]:ring-1">
        {topbarActions}
      </div>
    );
  }, [topbarActions]);

  const tabBarNode = showVisibleTabBar ? (
    <V2TabBar
      variant={V2TabBarVariant.HEADER}
      compact
      tabs={tabs!}
      activeTabId={activeTabId}
      onTabSelect={onTabSelect}
      onTabClose={onTabClose}
      onTabsReorder={onTabsReorder}
      onTabContextMenu={onTabContextMenu}
      tooltipSide={isBottomTabBar ? V2PopoverSide.TOP : V2PopoverSide.BOTTOM}
      extra={hideTopbarUtilities ? undefined : topBarExtra}
      className={cn(
        isBottomTabBar
          ? "rounded-none border-t border-b-0 border-[color:var(--main-panel-border,var(--border))]"
          : isSeamless
            ? "rounded-none border-b border-[color:var(--main-panel-border,var(--border))]"
            : "rounded-t-2xl rounded-b-none border-b border-[color:var(--main-panel-border,var(--border))]",
      )}
    />
  ) : null;

  return (
    <div
      data-testid="v2-right-panel"
      className={cn(
        "v2-right-panel relative flex flex-1 min-w-0 flex-col h-full bg-[color:var(--main-panel-bg,var(--background))] text-foreground overflow-hidden transition-all duration-200",
        isSeamless
          ? "rounded-none border-0 shadow-none"
          : "rounded-2xl border border-[color:var(--main-panel-border,var(--border))] shadow-[0_8px_24px_rgba(15,23,42,0.08),0_2px_8px_rgba(15,23,42,0.05)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.05)]",
        className,
      )}
      {...props}
    >
      {/* ── Top Header: Render V2TabBar on TOP (when showTabBar && tabBarPosition=TOP); otherwise fallback to V2Topbar when no tabs ── */}
      {hasTabs ? (
        showVisibleTabBar && !isBottomTabBar ? (
          tabBarNode
        ) : null
      ) : hideTopbarUtilities ? (
        breadcrumbs && breadcrumbs.length > 0 ? (
          <div className="flex h-9 min-h-[36px] items-center px-4 sm:px-6 border-b border-[color:var(--main-panel-border,var(--border))] bg-background/60 flex-shrink-0">
            <V2Breadcrumb items={breadcrumbs} />
          </div>
        ) : null
      ) : (
        <V2Topbar
          breadcrumbs={breadcrumbs}
          branchName={branchName}
          companyName={companyName}
          logoUrl={logoUrl}
          onSearchClick={onSearchClick}
          onBranchClick={onBranchClick}
          actions={topbarActions}
        />
      )}

      {/* ── Main Content Area: in-flow flex-1 with clean scrollbar ── */}
      <main
        tabIndex={-1}
        className={cn(
          "v2-right-panel-content flex-1 overflow-y-auto overflow-x-hidden min-h-0 focus:outline-none",
          contentClassName,
        )}
      >
        {children}
      </main>

      {/* ── Bottom Status Bar: Breadcrumbs (view-only) + Footer Utilities ── */}
      {/* ── Bottom TabBar (Modern theme) & Bottom Status Bar ── */}
      {showVisibleTabBar && isBottomTabBar && tabBarNode}
      {showStatusBar && (
        <V2StatusBar
          breadcrumbs={breadcrumbs}
          showEnvIndicator={false}
          statusActions={footerStatusActions}
          selectionSlot={<V2SelectionSummaryFooter />}
          endActions={footerEndActions}
          openTabCount={tabs?.length}
          tabs={tabs}
          activeTabId={activeTabId}
          showTabBar={showTabBar}
          onToggleTabBar={onToggleTabBar}
          onTabSelect={onTabSelect}
          onTabClose={onTabClose}
          onTabPinToggle={onTabPinToggle}
          onTabOpenExternal={onTabOpenExternal}
          renderClock={renderClock}
        />
      )}
    </div>
  );
};

V2RightPanel.displayName = "V2RightPanel";
