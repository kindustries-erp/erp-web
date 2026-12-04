import * as React from "react";
import {
  V2Sidebar,
  V2TopNavBar,
  V2TopNavBarVariant,
  V2RightPanel,
  V2RightPanelVariant,
  V2TabBarPosition,
} from "@/v2/shared/components";
import { isV2TopNavTheme } from "@/v2/shared/theme";
import { cn } from "@/v2/shared/utils/cn";
import { CalendarPopoverWidget } from "@/v2/modules/calendar-events-management";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { V2AdminRouteId } from "@/v2/shared/types";
import { useV2AdminNav } from "./hooks/useV2AdminNav";
import type { V2AdminLayoutProps } from "./V2AdminLayout.type";

export const V2AdminLayoutDesktop: React.FC<V2AdminLayoutProps> = ({
  children,
  activeNavId = V2AdminRouteId.DASHBOARD,
  breadcrumbs,
  userName,
  branchName,
  tenantName,
  sections,
  onNavigate,
  onSearchClick,
  onBranchClick,
  appName,
  logoUrl,
  contentClassName,
  notificationNode,
  collapsed,
  onToggleCollapse,
  currentTheme,
  userMenuNode,
  hideSidebar = false,
}) => {
  const isTopNav = isV2TopNavTheme(currentTheme);
  const {
    effectiveAppName,
    effectiveTenantName,
    effectiveUserName,
    effectiveBranchName,
    dynamicSections,
    fallbackBreadcrumbs,
    handleNavigate,
  } = useV2AdminNav({
    activeNavId,
    appName,
    tenantName,
    userName,
    branchName,
    sections,
    onNavigate,
  });

  return (
    <div
      data-testid="v2-admin-layout-desktop"
      className={cn(
        "flex h-screen w-full overflow-hidden bg-[color:var(--app-shell-bg,var(--background))] text-foreground select-none",
        isTopNav ? "flex-col p-0 gap-0" : "p-2 gap-2",
      )}
    >
      {isTopNav ? (
        <V2TopNavBar
          variant={V2TopNavBarVariant.SEAMLESS}
          sections={dynamicSections}
          activeId={activeNavId}
          onNavigate={handleNavigate}
          appName={effectiveAppName}
          logoUrl={logoUrl}
          onSearchClick={onSearchClick}
          userMenuNode={userMenuNode}
          notificationNode={notificationNode}
          hideNavigation={hideSidebar}
        />
      ) : (
        !hideSidebar && (
          <V2Sidebar
            sections={dynamicSections}
            activeId={activeNavId}
            onNavigate={handleNavigate}
            appName={effectiveAppName}
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
            notificationNode={null}
            user={{
              displayName: effectiveUserName,
              avatarInitials: effectiveUserName
                ? effectiveUserName.substring(0, 2).toUpperCase()
                : "AD",
              unreadCount: 0,
            }}
          />
        )
      )}

      <V2RightPanel
        breadcrumbs={breadcrumbs ?? fallbackBreadcrumbs}
        branchName={effectiveBranchName}
        companyName={effectiveTenantName}
        logoUrl={logoUrl}
        onSearchClick={onSearchClick}
        onBranchClick={onBranchClick}
        topbarActions={notificationNode}
        contentClassName={contentClassName}
        hideTopbarUtilities={isTopNav}
        tabBarPosition={
          isTopNav ? V2TabBarPosition.BOTTOM : V2TabBarPosition.TOP
        }
        showTabBar={useV2UiSettingsStore((s) => s.showTabBar)}
        onToggleTabBar={useV2UiSettingsStore((s) => s.toggleTabBar)}
        variant={
          isTopNav ? V2RightPanelVariant.SEAMLESS : V2RightPanelVariant.FLOATING
        }
        renderClock={(clock) => <CalendarPopoverWidget trigger={clock} />}
      >
        {children}
      </V2RightPanel>
    </div>
  );
};

V2AdminLayoutDesktop.displayName = "V2AdminLayoutDesktop";
