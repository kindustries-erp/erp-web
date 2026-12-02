import * as React from "react";
import { LayoutDashboard } from "lucide-react";
import {
  V2Sidebar,
  V2RightPanel,
  V2EnvStamp,
  resolveV2BreadcrumbsFromSections,
} from "@/v2/shared/components";
import { CalendarPopoverWidget } from "@/v2/modules/calendar-events-management";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  getV2NavigationSections,
  filterV2NavSections,
  DEFAULT_V2_NAV_ITEMS,
  DEFAULT_V2_SECTIONS,
} from "./navigation";
import { V2AppLayoutProps } from "./V2AppLayout.type";

export { DEFAULT_V2_NAV_ITEMS, DEFAULT_V2_SECTIONS };

export const V2AppLayoutDesktop: React.FC<V2AppLayoutProps> = ({
  children,
  activeNavId = "dashboard",
  breadcrumbs,
  userName,
  branchName,
  tenantName = "Enterprise Ecosystem",
  sections,
  navItems,
  tabs,
  activeTabId,
  onNavigate,
  onSidebarItemContextMenu,
  onTabSelect,
  onTabClose,
  onTabContextMenu,
  onSearchClick,
  onBranchClick,
  appName,
  logoUrl,
  contentClassName,
  userMenuNode,
  notificationNode,
  onClickLogo,
  collapsed,
  onToggleCollapse,
  hideSidebar = false,
}) => {
  const { t, locale } = useV2Translation();
  const can = useV2PermissionChecker();

  const dynamicSections = React.useMemo(
    () => filterV2NavSections(getV2NavigationSections(t), can),
    [t, locale, can],
  );

  const effectiveSections = React.useMemo(
    () => sections ?? (navItems ? undefined : dynamicSections),
    [sections, navItems, dynamicSections],
  );

  const fallbackBreadcrumbs = React.useMemo(() => {
    const navSections =
      effectiveSections ??
      (navItems ? [{ id: "default", items: navItems }] : []);
    const resolved = resolveV2BreadcrumbsFromSections(
      navSections,
      activeNavId,
      { onNavigate },
    );
    if (resolved.length > 0) return resolved;
    return [{ label: t("v2.nav.items.dashboard", "Tổng quan") }];
  }, [effectiveSections, navItems, activeNavId, onNavigate, t, locale]);

  const fallbackTabs = React.useMemo(
    () => [
      {
        id: "dashboard",
        label: t("v2.nav.items.dashboard", "Tổng quan"),
        icon: LayoutDashboard,
        isClosable: false,
      },
    ],
    [t, locale],
  );

  const effectiveUserName =
    userName ?? t("v2.sidebar.userFallback", "Quản trị viên");
  const effectiveBranchName =
    branchName ?? t("v2.topbar.mainBranch", "Chi nhánh chính");

  return (
    <div
      data-testid="v2-app-layout-desktop"
      className="flex h-screen w-full overflow-hidden p-2 gap-2 bg-[color:var(--app-shell-bg,var(--background))] text-foreground"
    >
      <V2EnvStamp />
      {/* Card 1: Sidebar floating card */}
      {!hideSidebar && (
        <V2Sidebar
          sections={effectiveSections}
          items={navItems}
          activeId={activeNavId}
          onNavigate={onNavigate}
          onItemContextMenu={onSidebarItemContextMenu}
          appName={appName}
          logoUrl={logoUrl}
          onClickLogo={onClickLogo}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          userMenuNode={userMenuNode}
          notificationNode={null}
          user={{
            displayName: effectiveUserName,
            avatarInitials: effectiveUserName
              ? effectiveUserName.substring(0, 2).toUpperCase()
              : "AD",
            unreadCount: 0,
          }}
        />
      )}

      {/* Card 2: Right Panel floating card with Topbar, Content & TabBar */}
      <V2RightPanel
        breadcrumbs={breadcrumbs ?? fallbackBreadcrumbs}
        branchName={effectiveBranchName}
        companyName={tenantName}
        logoUrl={logoUrl}
        onSearchClick={onSearchClick}
        onBranchClick={onBranchClick}
        topbarActions={notificationNode}
        contentClassName={contentClassName}
        tabs={tabs ?? fallbackTabs}
        activeTabId={activeTabId ?? "dashboard"}
        onTabSelect={onTabSelect ?? (() => {})}
        onTabClose={onTabClose}
        onTabContextMenu={onTabContextMenu}
        renderClock={(clock) => <CalendarPopoverWidget trigger={clock} />}
      >
        {children}
      </V2RightPanel>
    </div>
  );
};
