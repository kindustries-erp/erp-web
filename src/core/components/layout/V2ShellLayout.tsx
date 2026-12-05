import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Bell, ChevronsUpDown } from "lucide-react";
import { useAppStore, isTopNavTheme } from "@/core/config/appStore";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import {
  ErpCompanyProfileDrawer,
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { useT } from "@/core/i18n";
import type { PageKey } from "@/shared/types";
import { V2AppLayout } from "@/v2/app/layouts/v2-app-layout";
import {
  type V2BreadcrumbItem,
  type V2SidebarItem,
  resolveV2BreadcrumbsFromSections,
  V2UniversalSearchModal,
  V2NotificationPopover,
  V2UserMenu,
  V2PopoverSide,
  V2PopoverAlign,
  V2Button,
  V2Text,
  triggerV2ContextMenu,
  V2ContextMenuSource,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2_IDENTITY_SIZE_CLASS,
  V2_IDENTITY_TEXT_SIZE_CLASS,
} from "@/v2/shared/constants";
import { useV2ShellNavSections } from "@/v2/app/layouts/v2-app-layout/navigation";
import { useV2AdaptedTabs } from "./adapters/useV2AdaptedTabs";
import { useV2ShellSearchItems } from "./adapters/useV2ShellSearchItems";
import { useEnsureValidCurrentBranch } from "./hooks/useEnsureValidCurrentBranch";
import { useFaviconEffect } from "./hooks/useFaviconEffect";
import { V2UserProfileDrawer, V2UserSettingsDrawer } from "@/v2/modules/auth";
import { useQuery } from "@tanstack/react-query";
import {
  notificationsApi,
  type CoreNotification,
} from "@/core/api/notifications";
import { resolveNotificationHref } from "@/v2/app/router/notificationTargetRoutes";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";

const PAGE_KEY_NAV_ALIASES: Partial<Record<PageKey, string>> = {
  "erp-permissions-core": "permission",
  "garage-dashboard": "garage-cases",
};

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
  const { data: companyProfile } = useV2CompanyProfile();
  const t = useT();
  useEnsureValidCurrentBranch();
  useFaviconEffect(companyProfile, t("nav.appName", "Hệ thống ERP"));

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [userSettingsOpen, setUserSettingsOpen] = useState(false);

  const { data: inboxData } = useQuery({
    queryKey: ["notifications", "inbox"],
    queryFn: notificationsApi.findInbox,
    refetchInterval: 30000,
  });

  const notifications = inboxData?.items ?? [];
  const unreadCount = inboxData?.unreadCount ?? 0;

  /** Bấm thông báo có đích được hỗ trợ thì mở đúng chứng từ; không thì chỉ đánh dấu đã đọc. */
  const handleNotificationClick = useCallback((notif: CoreNotification) => {
    const href = resolveNotificationHref(
      notif.target,
      window.location.pathname,
    );
    if (href) navigateV2Url(href);
  }, []);

  const sections = useV2ShellNavSections();
  const {
    tabs,
    activeTabId,
    handleTabSelect,
    handleTabClose,
    handleTabPinToggle,
    handleTabOpenExternal,
    handleTabsReorder,
  } = useV2AdaptedTabs();

  // Ctrl+K: tab đang mở lên trước, rồi đến menu
  const searchItems = useV2ShellSearchItems(tabs, activeTabId);

  // Global Ctrl+K / Cmd+K handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const displayName =
    employee?.full_name ??
    employee?.email ??
    profile?.email ??
    t("nav.bottom.userFallback", "Quản trị viên");
  const branchName =
    companyProfile?.companyName || t("v2.topbar.mainBranch", "Chi nhánh chính");
  const tenantName = companyProfile?.companyName || "Enterprise Ecosystem";
  const resolvedLogoUrl = resolveCompanyLogoUrl(
    companyProfile?.logo,
    V2_API_BASE_URL,
  );
  const sidebarAppName =
    companyProfile?.shortName?.trim() || t("nav.appName", "Hệ thống ERP");

  const av = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w: string) => w[0].toUpperCase())
    .join("");

  const handleNavigate = useCallback(
    (item: { id: string }) => {
      navigate(item.id as PageKey);
    },
    [navigate],
  );

  const handleSidebarItemContextMenu = useCallback(
    (item: V2SidebarItem, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      triggerV2ContextMenu(
        e.clientX,
        e.clientY,
        item.id as PageKey,
        item.label,
        undefined,
        V2ContextMenuSource.SIDEBAR,
      );
    },
    [],
  );

  const handleTabContextMenu = useCallback(
    (tabId: string, e: React.MouseEvent) => {
      const openTab = useAppStore
        .getState()
        .openTabs.find((item) => item.instanceId === tabId);
      const tabEntry = tabs.find((item) => item.id === tabId);
      if (!openTab) return;
      e.preventDefault();
      e.stopPropagation();
      triggerV2ContextMenu(
        e.clientX,
        e.clientY,
        openTab.pageKey,
        typeof tabEntry?.label === "string"
          ? tabEntry.label
          : String(openTab.pageKey),
        undefined,
        V2ContextMenuSource.TABBAR,
        openTab.instanceId,
      );
    },
    [tabs],
  );

  // Breadcrumb theo cây menu; bấm một cấp mở popover menu của cấp đó
  const breadcrumbs: V2BreadcrumbItem[] = useMemo(() => {
    const resolvedNavId = PAGE_KEY_NAV_ALIASES[currentPage] ?? currentPage;
    const fromSections = resolveV2BreadcrumbsFromSections(
      sections,
      resolvedNavId,
      { onMenuNavigate: handleNavigate },
    );

    if (fromSections.length > 0) {
      return fromSections;
    }

    return [
      { label: t("nav.items.dashboard", "Tổng quan") },
      { label: String(currentPage) },
    ];
  }, [currentPage, sections, t, handleNavigate]);

  const isTopNav = isTopNavTheme(appTheme);

  const userMenuNode = useCallback(
    ({ collapsed = false }: { collapsed?: boolean } = {}) => (
      <V2UserMenu
        side={isTopNav ? V2PopoverSide.BOTTOM : V2PopoverSide.TOP}
        align={isTopNav ? V2PopoverAlign.END : V2PopoverAlign.START}
        onOpenProfile={() => setUserProfileOpen(true)}
        onOpenSettings={() => setUserSettingsOpen(true)}
      >
        <div
          className={cn(
            "flex items-center gap-2 px-1 py-[7px] rounded-lg hover:bg-accent/50 cursor-pointer transition-colors",
            collapsed ? "justify-center w-full" : "flex-1 min-w-0",
          )}
        >
          <div
            className={cn(
              "bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0",
              V2_IDENTITY_SIZE_CLASS,
              V2_IDENTITY_TEXT_SIZE_CLASS,
            )}
          >
            {av}
          </div>
          {!collapsed && (
            <>
              <V2Text
                as="span"
                variant="body-sm"
                truncate
                className="text-muted-fg font-medium flex-1 min-w-0 hidden sm:inline"
              >
                {displayName}
              </V2Text>
              <ChevronsUpDown className="w-3.5 h-3.5 text-faint flex-shrink-0 opacity-70 hidden sm:inline" />
            </>
          )}
        </div>
      </V2UserMenu>
    ),
    [av, displayName, isTopNav],
  );

  const notificationNode = (
    <V2NotificationPopover
      notifications={notifications}
      unreadCount={unreadCount}
      onNotificationClick={handleNotificationClick}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t("v2.notifications.title", "Thông báo")}
        className="relative w-8 h-8 rounded-lg text-muted-fg hover:text-foreground hover:bg-accent/60 p-0"
      >
        <Bell className="w-[18px] h-[18px] sm:w-4 sm:h-4 text-foreground/85 hover:text-foreground transition-colors" />
        {unreadCount > 0 && (
          <span className="v2-notif-dot absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full ring-2 ring-background" />
        )}
      </V2Button>
    </V2NotificationPopover>
  );

  return (
    <>
      <V2AppLayout
        activeNavId={currentPage}
        sections={sections}
        tabs={tabs}
        activeTabId={activeTabId}
        onNavigate={handleNavigate}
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
        onClickLogo={() => setCompanyProfileOpen(true)}
        onSearchClick={() => setSearchModalOpen(true)}
      >
        {children}
      </V2AppLayout>

      {/* Global Modals */}
      <V2UniversalSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        items={searchItems}
        onSelect={(item) => {
          if (item.section === "open-tab" && item.instanceId) {
            handleTabSelect(item.instanceId);
          } else {
            navigate(item.id as PageKey);
          }
          setSearchModalOpen(false);
        }}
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
