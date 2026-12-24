import React, { useState } from "react";
import { useAppStore, isTopNavTheme } from "@/core/config/appStore";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { ErpCompanyProfileDrawer } from "@/v2/modules/company-profile-management";
import { useT } from "@/core/i18n";
import { V2AppLayout } from "@/v2/app/layouts/v2-app-layout";
import { V2UniversalSearchModal } from "@/v2/shared/components";
import { useV2ShellNavSections } from "@/v2/app/layouts/v2-app-layout/navigation";
import { useV2NavigationAction } from "@/v2/shared/context/V2NavigationActionContext";
import type { PageKey } from "@/shared/types";
import { useV2ActiveNavId } from "@/v2/shared/hooks/useV2ActiveNavId";
import { V2UserProfileDrawer, V2UserSettingsDrawer } from "@/v2/modules/auth";
import { useV2AdaptedTabs } from "./adapters/useV2AdaptedTabs";
import { useV2ShellNavigate } from "./adapters/useV2ShellNavigate";
import { useV2ShellSearchItems } from "./adapters/useV2ShellSearchItems";
import { useV2ShellBreadcrumbs } from "./adapters/useV2ShellBreadcrumbs";
import { useEnsureValidCurrentBranch } from "./hooks/useEnsureValidCurrentBranch";
import { useFaviconEffect } from "./hooks/useFaviconEffect";
import { useV2ShellBranding } from "./hooks/useV2ShellBranding";
import { useV2ShellContextMenus } from "./hooks/useV2ShellContextMenus";
import { useV2ShellApprovals } from "./hooks/useV2ShellApprovals";
import { useV2ShellNotifications } from "./hooks/useV2ShellNotifications";
import { useV2ShellSearchModal } from "./hooks/useV2ShellSearchModal";
import { useV2ShellUserMenuNode } from "./hooks/useV2ShellUserMenuNode";
import { V2ShellNotificationNode } from "./components/V2ShellNotificationNode";
import { getShellDisplayName } from "./helpers/v2ShellIdentity.helper";

interface V2ShellLayoutProps {
  children: React.ReactNode;
}

export function V2ShellLayout({ children }: V2ShellLayoutProps) {
  const {
    currentPage,
    sidebarCollapsed,
    toggleSidebar,
    navigate,
    companyProfileOpen,
    setCompanyProfileOpen,
    appTheme,
    setAppTheme,
  } = useAppStore();
  const { employee, profile } = useAuthStore();
  const t = useT();
  const {
    companyProfile,
    branchName,
    tenantName,
    resolvedLogoUrl,
    sidebarAppName,
  } = useV2ShellBranding();
  useEnsureValidCurrentBranch();
  useFaviconEffect(companyProfile, t("nav.appName", "Hệ thống ERP"));

  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [userSettingsOpen, setUserSettingsOpen] = useState(false);
  const { notifications, unreadCount, handleNotificationClick } =
    useV2ShellNotifications();

  const approvals = useV2ShellApprovals(useV2ShellNavSections(), navigate);
  const sections = approvals.sections;
  const {
    tabs,
    activeTabId,
    handleTabSelect,
    handleTabClose,
    handleTabPinToggle,
    handleTabOpenExternal,
    handleTabsReorder,
  } = useV2AdaptedTabs();

  // Ctrl+K: tab đang mở lên trước, rồi đến menu (đồng bộ trực tiếp từ sections V2)
  const searchItems = useV2ShellSearchItems(tabs, activeTabId, sections);
  const {
    open: searchModalOpen,
    setOpen: setSearchModalOpen,
    handleSelect: handleSearchSelect,
  } = useV2ShellSearchModal({ handleTabSelect, navigate });

  const { handleSidebarItemContextMenu, handleTabContextMenu } =
    useV2ShellContextMenus(tabs);

  const displayName = getShellDisplayName(
    {
      fullName: employee?.full_name,
      email: employee?.email,
      profileEmail: profile?.email,
    },
    t("nav.bottom.userFallback", "Quản trị viên"),
  );

  const { handleNavigate, handleSectionOpen } = useV2ShellNavigate(navigate);
  const activeNavId = useV2ActiveNavId(sections, currentPage);

  const breadcrumbs = useV2ShellBreadcrumbs(
    activeNavId as PageKey,
    sections,
    handleNavigate,
  );

  const isTopNav = isTopNavTheme(appTheme);
  const { onGoHome } = useV2NavigationAction();

  const userMenuNode = useV2ShellUserMenuNode({
    displayName,
    isTopNav,
    setUserProfileOpen,
    setUserSettingsOpen,
    setCompanyProfileOpen,
  });

  const notificationNode = (
    <>
      {approvals.node}
      <V2ShellNotificationNode
        notifications={notifications}
        unreadCount={unreadCount}
        onNotificationClick={handleNotificationClick}
      />
    </>
  );

  return (
    <>
      <V2AppLayout
        activeNavId={activeNavId}
        sections={sections}
        tabs={tabs}
        activeTabId={activeTabId}
        onNavigate={handleNavigate}
        onSectionOpen={handleSectionOpen}
        onSidebarItemContextMenu={handleSidebarItemContextMenu}
        onTabSelect={handleTabSelect}
        onTabClose={handleTabClose}
        onTabPinToggle={handleTabPinToggle}
        onTabOpenExternal={handleTabOpenExternal}
        onTabsReorder={handleTabsReorder}
        onTabContextMenu={handleTabContextMenu}
        breadcrumbs={breadcrumbs}
        appName={sidebarAppName}
        logoUrl={resolvedLogoUrl}
        branchName={branchName}
        tenantName={tenantName}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        userMenuNode={userMenuNode}
        notificationNode={notificationNode}
        currentTheme={appTheme}
        onThemeChange={setAppTheme}
        onClickLogo={onGoHome}
        onSearchClick={() => setSearchModalOpen(true)}
      >
        {children}
      </V2AppLayout>

      {/* Global Modals */}
      <V2UniversalSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        items={searchItems}
        onSelect={handleSearchSelect}
      />

      <ErpCompanyProfileDrawer
        open={companyProfileOpen}
        onClose={() => setCompanyProfileOpen(false)}
      />

      <V2UserProfileDrawer
        open={userProfileOpen}
        onClose={() => setUserProfileOpen(false)}
      />

      <V2UserSettingsDrawer
        open={userSettingsOpen}
        onClose={() => setUserSettingsOpen(false)}
      />
    </>
  );
}
