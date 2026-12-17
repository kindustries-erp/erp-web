import React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { GLASS_BAR_CLASS } from "@/v2/shared/ui/floating-surface";
import { DrawerHeaderControls } from "./DrawerHeaderControls";
import type { DrawerHeaderProps } from "./DrawerHeader.type";

export const DrawerHeader: React.FC<DrawerHeaderProps> = ({
  title,
  titleExtra,
  headerNav,
  subtitle,
  icon,
  headerExtra,
  onClose,
  onToggleEdit,
  onCancelEdit,
  isEditing = false,
  enableFullscreen = false,
  isFullscreen = false,
  onToggleFullscreen,
  enablePin = false,
  isPinned = false,
  onTogglePin,
  enableMinimize = false,
  onMinimize,
  enableMiniView = false,
  onSwitchToMiniView,
  collapsibleRightPanel = false,
  isRightPanelCollapsed = false,
  onToggleRightPanel,
  className,
  closeAriaLabel,
  isScrolledTop = false,
}) => {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-3 sm:px-4 md:px-[18px] min-h-[44px] py-1.5",
        "border-b border-border/50 dark:border-white/[0.06] shrink-0 gap-2 transition-shadow duration-200",
        GLASS_BAR_CLASS,
        isScrolledTop
          ? "shadow-[0_4px_16px_-4px_rgba(15,23,42,0.08),0_2px_4px_-2px_rgba(15,23,42,0.04)] dark:shadow-[0_4px_18px_-4px_rgba(0,0,0,0.45),0_2px_5px_-2px_rgba(0,0,0,0.3)]"
          : "shadow-none",
        className,
      )}
    >
      {/* Left: Icon, Title, Badge, Subtitle */}
      <div
        className={cn(
          "flex items-center gap-2 min-w-0",
          headerNav ? "shrink-0 max-w-[38vw] lg:max-w-[420px]" : "flex-1",
        )}
      >
        {icon && (
          <div className="text-muted-fg dark:text-teal-400 shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div
            data-testid="v2-drawer-header-title-row"
            className={cn(
              "flex items-center gap-2 min-w-0",
              headerNav ? "flex-nowrap" : "flex-wrap",
            )}
          >
            <V2Text
              as={typeof title === "string" ? "span" : "div"}
              variant="drawer-title"
              className="truncate leading-tight font-semibold"
            >
              {title}
            </V2Text>
            {titleExtra && <div className="shrink-0">{titleExtra}</div>}
          </div>
          {subtitle && (
            <V2Text
              as={typeof subtitle === "string" ? "span" : "div"}
              variant="drawer-subtitle"
              className="mt-0.5 leading-none block"
            >
              {subtitle}
            </V2Text>
          )}
        </div>
      </div>

      {headerNav && (
        <div
          data-testid="v2-drawer-header-nav"
          className="hidden min-w-0 flex-1 overflow-hidden md:flex md:justify-center"
        >
          {headerNav}
        </div>
      )}

      <DrawerHeaderControls
        headerExtra={headerExtra}
        onClose={onClose}
        onToggleEdit={onToggleEdit}
        onCancelEdit={onCancelEdit}
        isEditing={isEditing}
        enableFullscreen={enableFullscreen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        enablePin={enablePin}
        isPinned={isPinned}
        onTogglePin={onTogglePin}
        enableMinimize={enableMinimize}
        onMinimize={onMinimize}
        enableMiniView={enableMiniView}
        onSwitchToMiniView={onSwitchToMiniView}
        collapsibleRightPanel={collapsibleRightPanel}
        isRightPanelCollapsed={isRightPanelCollapsed}
        onToggleRightPanel={onToggleRightPanel}
        closeAriaLabel={closeAriaLabel}
      />
    </div>
  );
};
