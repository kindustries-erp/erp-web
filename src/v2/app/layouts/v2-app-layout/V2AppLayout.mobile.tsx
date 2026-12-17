import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { isV2TopNavTheme } from "@/v2/shared/theme";
import {
  V2Header,
  V2BottomNavVariant,
  V2EnvStamp,
  resolveV2BreadcrumbsFromSections,
} from "@/v2/shared/components";
import { useV2MobileNav } from "./hooks/useV2MobileNav";
import { V2AppLayoutProps } from "./V2AppLayout.type";
import {
  V2MobileNavOverlays,
  useV2MobileHeaderTriggers,
} from "./V2AppLayout.mobile.parts";

export const V2AppLayoutMobile: React.FC<V2AppLayoutProps> = ({
  children,
  activeNavId = "dashboard",
  breadcrumbs,
  userName,
  userRole,
  tenantName,
  branchName,
  logoUrl,
  sections,
  navItems,
  onNavigate,
  onSidebarItemContextMenu,
  onBranchClick,
  onClickLogo,
  appName,
  contentClassName,
  userMenuNode,
  notificationNode,
  currentTheme,
  onThemeChange,
  bottomNavVariant = V2BottomNavVariant.FLOATING,
  bottomNavIndicator = "pill",
  hideBottomNav = false,
  hideSidebar = false,
}) => {
  const nav = useV2MobileNav({ activeNavId, sections, navItems, onNavigate });
  const [appearanceOpen, setAppearanceOpen] = React.useState(false);
  const [mobileTopNavOpen, setMobileTopNavOpen] = React.useState(false);
  const isTopNav = isV2TopNavTheme(currentTheme);

  const fallbackBreadcrumbs = React.useMemo(() => {
    const navSections =
      sections ??
      (navItems ? [{ id: "default", items: navItems }] : nav.filteredSections);
    const resolved = resolveV2BreadcrumbsFromSections(
      navSections,
      activeNavId,
      { onNavigate },
    );
    return resolved.length > 0
      ? resolved
      : [{ label: nav.t("v2.nav.items.dashboard", "Tổng quan") }];
  }, [sections, navItems, nav.filteredSections, activeNavId, onNavigate, nav]);

  const effectiveUserName =
    userName ?? nav.t("v2.sidebar.userFallback", "Quản trị viên");

  const filteredSectionsCount = React.useMemo(
    () => nav.filteredSections.reduce((acc, s) => acc + s.items.length, 0),
    [nav.filteredSections],
  );

  const { appearanceTriggerNode, mobileMenuTriggerNode } =
    useV2MobileHeaderTriggers({
      isTopNav,
      hideSidebar,
      onOpenAppearance: () => setAppearanceOpen(true),
      onOpenTopNav: () => setMobileTopNavOpen(true),
      appearanceLabel: nav.t("v2.appearance.title", "Giao diện & Ngôn ngữ"),
      menuLabel: nav.t("v2.topNav.mobileMenuTitle", "Điều hướng hệ thống"),
    });

  const showBottomNav =
    !hideBottomNav && !hideSidebar && nav.shouldShowBottomNav;
  const effectiveBottomNavVariant =
    !nav.shouldShowCenterHero &&
    bottomNavVariant === V2BottomNavVariant.HERO_CENTER
      ? V2BottomNavVariant.FLOATING
      : bottomNavVariant;

  return (
    <div
      data-testid="v2-app-layout-mobile"
      className="flex min-h-screen w-full flex-col bg-background text-foreground"
    >
      <V2EnvStamp />
      <V2Header
        breadcrumbs={breadcrumbs ?? fallbackBreadcrumbs}
        userName={effectiveUserName}
        userRole={userRole}
        tenantName={tenantName}
        branchName={branchName}
        logoUrl={logoUrl}
        onClickLogo={onClickLogo}
        onBranchClick={onBranchClick ?? onClickLogo}
        userMenuNode={userMenuNode}
        notificationNode={notificationNode}
        appearanceNode={appearanceTriggerNode}
        mobileMenuNode={mobileMenuTriggerNode}
      />
      <main
        tabIndex={-1}
        className={cn(
          "flex-1 overflow-y-auto px-2 py-2.5 focus:outline-none sm:px-4 sm:py-4",
          showBottomNav ? "pb-16" : "pb-4",
          contentClassName,
        )}
      >
        {children}
      </main>
      <V2MobileNavOverlays
        showBottomNav={showBottomNav}
        bottomNavItems={nav.bottomNavItems}
        shouldShowCenterHero={nav.shouldShowCenterHero}
        allMenuItem={nav.allMenuItem}
        bottomActiveId={nav.bottomActiveId}
        effectiveBottomNavVariant={effectiveBottomNavVariant}
        bottomNavIndicator={bottomNavIndicator}
        onMobileNavigate={nav.handleMobileNavigate}
        catalogOpen={nav.catalogOpen}
        setCatalogOpen={nav.setCatalogOpen}
        closeCatalog={nav.closeCatalog}
        allAvailableItems={nav.allAvailableItems}
        filteredSectionsCount={filteredSectionsCount}
        searchQuery={nav.searchQuery}
        setSearchQuery={nav.setSearchQuery}
        isCustomizing={nav.isCustomizing}
        setIsCustomizing={nav.setIsCustomizing}
        limitWarning={nav.limitWarning}
        currentSelectedIds={nav.currentSelectedIds}
        pinnedIds={nav.pinnedIds}
        setPinnedIds={nav.setPinnedIds}
        default4Items={nav.default4Items}
        resetToDefault={nav.resetToDefault}
        filteredSections={nav.filteredSections}
        activeNavId={activeNavId}
        onNavigate={onNavigate}
        handleToggleItem={nav.handleToggleItem}
        appearanceOpen={appearanceOpen}
        setAppearanceOpen={setAppearanceOpen}
        currentTheme={currentTheme}
        onThemeChange={onThemeChange}
        isTopNav={isTopNav}
        hideSidebar={hideSidebar}
        mobileTopNavOpen={mobileTopNavOpen}
        setMobileTopNavOpen={setMobileTopNavOpen}
        appName={appName}
        onSidebarItemContextMenu={onSidebarItemContextMenu}
      />
    </div>
  );
};

V2AppLayoutMobile.displayName = "V2AppLayoutMobile";
