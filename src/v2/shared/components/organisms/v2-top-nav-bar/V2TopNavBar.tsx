import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2_IDENTITY_SIZE_CLASS } from "@/v2/shared/constants";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2NavSectionData } from "@/v2/shared/types";
import {
  V2Button,
  V2Image,
  V2SidebarLogo,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2QuickSearch } from "@/v2/shared/components/molecules/v2-quick-search";
import { V2ImpersonationBanner } from "@/v2/shared/components/molecules/v2-impersonation-banner";
import { V2TopNavMegaMenu } from "@/v2/shared/components/molecules/v2-top-nav-mega-menu";
import { V2TopNavBarVariant, type V2TopNavBarProps } from "./V2TopNavBar.type";
import { MORE_SECTION_ID, useV2TopNavBar } from "./V2TopNavBar.hook";
import { V2TopNavBarNav } from "./V2TopNavBarNav";

export const V2TopNavBar: React.FC<V2TopNavBarProps> = ({
  sections,
  items,
  activeId,
  onNavigate,
  onSectionOpen,
  onItemContextMenu,
  appName,
  logoUrl,
  onClickLogo,
  onSearchClick,
  userMenuNode,
  notificationNode,
  hideNavigation = false,
  variant = V2TopNavBarVariant.SEAMLESS,
  className,
  ...props
}) => {
  const { t } = useV2Translation();
  const displayAppName = appName ?? t("v2.sidebar.appName", "ERP");

  const effectiveSections = React.useMemo<V2NavSectionData[]>(() => {
    if (sections && sections.length > 0) return sections;
    if (items && items.length > 0) return [{ id: "default", items }];
    return [];
  }, [sections, items]);

  const {
    containerRef,
    navAreaRef,
    openSectionId,
    setOpenSectionId,
    visibleSections,
    overflowSections,
    activeOpenSection,
  } = useV2TopNavBar(effectiveSections);

  const resolvedUserMenuNode =
    typeof userMenuNode === "function"
      ? userMenuNode({ collapsed: false })
      : userMenuNode;

  const isMoreOpen = openSectionId === MORE_SECTION_ID;
  const isMenuOpen =
    !hideNavigation && Boolean(activeOpenSection || isMoreOpen);
  const isSeamless = variant === V2TopNavBarVariant.SEAMLESS;

  return (
    <header
      ref={containerRef}
      data-testid="v2-top-nav-bar"
      className={cn(
        "v2-top-nav-bar relative flex h-11 min-h-[44px] w-full shrink-0 items-center justify-between gap-3 px-4 sm:px-6 text-foreground select-none transition-colors",
        isMenuOpen ? "z-[640]" : "z-[440]",
        isSeamless
          ? cn(
              "rounded-none border-x-0 border-t-0 shadow-none",
              isMenuOpen
                ? "border-b-0 bg-[color:var(--popup-bg,var(--surface))]"
                : "border-b border-[color:var(--main-panel-border,var(--border))] bg-[color:var(--surface)]",
            )
          : cn(
              "border border-[color:var(--main-panel-border,var(--border))] shadow-[var(--panel-shadow,0_4px_16px_rgba(15,23,42,0.06))]",
              isMenuOpen
                ? "rounded-none border-b-0 bg-[color:var(--popup-bg,var(--surface))]"
                : "rounded-2xl bg-[color:var(--surface)]",
            ),
        className,
      )}
      {...props}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClickLogo}
        aria-label={displayAppName}
        className="h-7 -ml-2 px-1.5 gap-2 rounded-full shrink-0 hover:bg-surface-hover"
      >
        <V2Image
          src={logoUrl}
          alt={displayAppName}
          className={cn(
            "rounded-lg object-contain bg-background border border-[color:var(--item-border,var(--border))]",
            V2_IDENTITY_SIZE_CLASS,
          )}
          containerClassName="flex-shrink-0"
          fallbackIcon={<V2SidebarLogo />}
        />
        <V2Text
          as="span"
          variant="body"
          weight="semibold"
          truncate
          className="hidden sm:inline text-sm font-semibold text-foreground max-w-[160px]"
        >
          {displayAppName}
        </V2Text>
      </V2Button>

      {!hideNavigation && (
        <V2TopNavBarNav
          navAreaRef={navAreaRef}
          visibleSections={visibleSections}
          overflowCount={overflowSections.length}
          openSectionId={openSectionId}
          activeId={activeId}
          onSelectSection={setOpenSectionId}
          onNavigate={onNavigate}
          onSectionOpen={onSectionOpen}
        />
      )}

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <V2ImpersonationBanner compact />
        {onSearchClick && (
          <V2QuickSearch
            onClick={onSearchClick}
            className="h-7 rounded-md px-2"
          />
        )}
        {resolvedUserMenuNode}
        {notificationNode}
      </div>

      {isMenuOpen && (
        <V2TopNavMegaMenu
          section={activeOpenSection}
          overflowSections={isMoreOpen ? overflowSections : undefined}
          activeId={activeId}
          seamless={isSeamless}
          onNavigate={onNavigate}
          onItemContextMenu={onItemContextMenu}
          onClose={() => setOpenSectionId(null)}
        />
      )}
    </header>
  );
};

V2TopNavBar.displayName = "V2TopNavBar";
