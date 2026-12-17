import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2SidebarIcon } from "@/v2/shared/components/atoms/v2-sidebar-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { Badge } from "@/v2/shared/ui";
import { V2SidebarNavItemProps } from "./V2SidebarNavItem.type";

export const V2SidebarNavItem: React.FC<V2SidebarNavItemProps> = ({
  label,
  icon,
  iconNode,
  isActive = false,
  isCollapsed = false,
  badgeCount,
  onClick,
  className,
  ...props
}) => {
  return (
    <AppTooltip content={label} side="right" disabled={!isCollapsed}>
      <div
        role="button"
        tabIndex={0}
        data-testid="v2-sidebar-nav-item"
        aria-label={label}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
        className={cn(
          "group flex min-h-[34px] items-center gap-2 mx-2 px-2 py-[7px] rounded-md cursor-pointer whitespace-nowrap overflow-hidden text-sm font-medium transition-colors select-none",
          "text-muted-fg opacity-85 hover:opacity-100 hover:bg-[color:var(--sidebar-hover-bg,rgba(0,0,0,0.04))] hover:text-[color:var(--sidebar-hover-fg,var(--foreground))]",
          isActive &&
            "!text-[color:var(--sidebar-active-fg,var(--foreground))] font-semibold opacity-100 bg-[color:var(--sidebar-active-bg,rgba(0,0,0,0.06))] shadow-xs",
          isCollapsed && "justify-center px-0 mx-1",
          className,
        )}
        {...props}
      >
        <V2SidebarIcon icon={icon} isActive={isActive}>
          {iconNode}
        </V2SidebarIcon>

        {!isCollapsed && (
          <V2Text
            as="span"
            variant="body-sm"
            truncate
            className="nav-label flex-1 text-left text-sm text-inherit font-inherit"
          >
            {label}
          </V2Text>
        )}

        {!isCollapsed && typeof badgeCount === "number" && badgeCount > 0 && (
          <Badge
            variant="secondary"
            className="ml-auto h-4 px-1 text-3xs font-semibold"
          >
            {badgeCount > 99 ? "99+" : badgeCount}
          </Badge>
        )}
      </div>
    </AppTooltip>
  );
};
