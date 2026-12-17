import * as React from "react";
import { Palette, Menu } from "lucide-react";
import {
  V2Button,
  V2BottomNav,
  V2MobileCatalogDrawer,
  V2MobileAppearanceDrawer,
  V2TopNavMobileDrawer,
} from "@/v2/shared/components";
import type { V2NavItem, V2NavSectionData } from "@/v2/shared/types";
import type { V2BottomNavVariantType } from "@/v2/shared/components/organisms/v2-bottom-nav";
import type { V2NavIndicatorType } from "@/v2/shared/components/molecules/v2-nav-item";
import { MAX_PINNED_MOBILE_NAV } from "@/v2/shared/stores/useV2MobileNavStore";

export function useV2MobileHeaderTriggers({
  isTopNav,
  hideSidebar,
  onOpenAppearance,
  onOpenTopNav,
  appearanceLabel,
  menuLabel,
}: {
  isTopNav: boolean;
  hideSidebar: boolean;
  onOpenAppearance: () => void;
  onOpenTopNav: () => void;
  appearanceLabel: string;
  menuLabel: string;
}) {
  const appearanceTriggerNode = React.useMemo(
    () => (
      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        aria-label={appearanceLabel}
        data-testid="mobile-appearance-trigger-btn"
        onClick={onOpenAppearance}
        className="relative min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] h-11 w-11 sm:h-9 sm:w-9 rounded-lg text-muted-fg hover:text-foreground hover:bg-accent/60 p-0 touch-manipulation active:scale-[0.98]"
      >
        <Palette className="w-[18px] h-[18px] text-foreground/85 hover:text-foreground transition-colors" />
      </V2Button>
    ),
    [appearanceLabel, onOpenAppearance],
  );

  const mobileMenuTriggerNode = React.useMemo(() => {
    if (!isTopNav || hideSidebar) return null;
    return (
      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        aria-label={menuLabel}
        data-testid="mobile-top-nav-trigger-btn"
        onClick={onOpenTopNav}
        className="relative min-h-[44px] min-w-[44px] h-11 w-11 rounded-lg text-muted-fg hover:text-foreground hover:bg-accent/60 p-0 touch-manipulation active:scale-[0.98]"
      >
        <Menu className="w-[18px] h-[18px] text-foreground/85 hover:text-foreground transition-colors" />
      </V2Button>
    );
  }, [isTopNav, hideSidebar, menuLabel, onOpenTopNav]);

  return { appearanceTriggerNode, mobileMenuTriggerNode };
}

interface V2MobileNavOverlaysProps {
  showBottomNav: boolean;
  bottomNavItems: V2NavItem[];
  shouldShowCenterHero: boolean;
  allMenuItem?: V2NavItem;
  bottomActiveId?: string;
  effectiveBottomNavVariant: V2BottomNavVariantType;
  bottomNavIndicator: V2NavIndicatorType;
  onMobileNavigate: (item: V2NavItem) => void;
  catalogOpen: boolean;
  setCatalogOpen: (open: boolean) => void;
  closeCatalog: () => void;
  allAvailableItems: V2NavItem[];
  filteredSectionsCount: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isCustomizing: boolean;
  setIsCustomizing: (v: boolean) => void;
  limitWarning: string | null;
  currentSelectedIds: string[];
  pinnedIds: string[];
  setPinnedIds: (ids: string[]) => void;
  default4Items: V2NavItem[];
  resetToDefault: () => void;
  filteredSections: V2NavSectionData[];
  activeNavId: string;
  onNavigate?: (item: V2NavItem) => void;
  handleToggleItem: (id: string) => void;
  appearanceOpen: boolean;
  setAppearanceOpen: (open: boolean) => void;
  currentTheme?: string;
  onThemeChange?: (theme: unknown) => void;
  isTopNav: boolean;
  hideSidebar: boolean;
  mobileTopNavOpen: boolean;
  setMobileTopNavOpen: (open: boolean) => void;
  appName?: string;
  onSidebarItemContextMenu?: (item: V2NavItem, e: React.MouseEvent) => void;
}

export const V2MobileNavOverlays: React.FC<V2MobileNavOverlaysProps> = (p) => (
  <>
    {p.showBottomNav && (
      <>
        <V2BottomNav
          items={p.bottomNavItems}
          centerHeroItem={p.shouldShowCenterHero ? p.allMenuItem : undefined}
          activeId={p.bottomActiveId}
          variant={p.effectiveBottomNavVariant}
          indicator={p.bottomNavIndicator}
          onNavigate={p.onMobileNavigate}
          onHeroClick={() => p.setCatalogOpen(true)}
        />
        {p.shouldShowCenterHero && (
          <V2MobileCatalogDrawer
            open={p.catalogOpen}
            onOpenChange={(open) => {
              p.setCatalogOpen(open);
              if (!open) p.closeCatalog();
            }}
            totalModulesCount={p.allAvailableItems.length}
            filteredSectionsCount={p.filteredSectionsCount}
            searchQuery={p.searchQuery}
            onSearchChange={p.setSearchQuery}
            isCustomizing={p.isCustomizing}
            limitWarning={p.limitWarning}
            currentCount={p.currentSelectedIds.length}
            maxCount={MAX_PINNED_MOBILE_NAV}
            onStartCustomize={() => {
              if (p.pinnedIds.length === 0) {
                p.setPinnedIds(p.default4Items.map((it) => it.id));
              }
              p.setIsCustomizing(true);
            }}
            onFinishCustomize={() => p.setIsCustomizing(false)}
            onResetDefault={p.resetToDefault}
            sections={p.filteredSections}
            selectedIds={p.currentSelectedIds}
            activeNavId={p.activeNavId}
            onItemClick={(item) => {
              if (p.isCustomizing) {
                p.handleToggleItem(item.id);
              } else {
                p.setCatalogOpen(false);
                p.onNavigate?.(item);
              }
            }}
          />
        )}
      </>
    )}
    <V2MobileAppearanceDrawer
      open={p.appearanceOpen}
      onOpenChange={p.setAppearanceOpen}
      currentTheme={p.currentTheme}
      onThemeChange={p.onThemeChange}
    />
    {p.isTopNav && !p.hideSidebar && (
      <V2TopNavMobileDrawer
        open={p.mobileTopNavOpen}
        onOpenChange={p.setMobileTopNavOpen}
        sections={p.filteredSections}
        activeId={p.activeNavId}
        appName={p.appName}
        onNavigate={p.onNavigate}
        onItemContextMenu={p.onSidebarItemContextMenu}
      />
    )}
  </>
);
