import * as React from "react";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2SidebarSectionProps } from "./V2SidebarSection.type";

export const V2SidebarSection: React.FC<V2SidebarSectionProps> = ({
  label,
  isCollapsed = false,
  defaultOpen = true,
  onToggle,
  onLabelClick,
  children,
  className,
  ...props
}) => {
  const { t } = useV2Translation();
  const [isExpanded, setIsExpanded] = useState(defaultOpen);

  const handleToggle = () => {
    setIsExpanded((prev) => !prev);
    onToggle?.();
  };

  if (!label) {
    return (
      <div className={cn("sidebar-nav-section py-1", className)} {...props}>
        {/* Cách đều như mục trong nhóm có tên, để nền mục đang chọn và mục đang rê không chạm nhau. */}
        <div className="space-y-0.5">{children}</div>
      </div>
    );
  }

  return (
    <div className={cn("sidebar-nav-section py-1", className)} {...props}>
      {!isCollapsed && onLabelClick && (
        <div
          data-testid="v2-sidebar-section-header"
          className="sidebar-label-el flex items-center justify-between gap-1 px-4 pt-2 pb-1 text-sidebar-label select-none"
        >
          <V2Button
            type="button"
            variant="ghost"
            onClick={onLabelClick}
            aria-label={t("v2.nav.openProcess", { section: label })}
            title={t("v2.nav.openProcess", { section: label })}
            className="h-auto min-w-0 flex-1 justify-start rounded-sm p-0 text-caption font-semibold uppercase tracking-[0.08em] text-inherit hover:bg-transparent hover:text-[color:var(--sidebar-hover-fg,var(--foreground))] hover:underline"
          >
            <V2Text
              as="span"
              variant="label"
              truncate
              className="text-inherit uppercase tracking-[0.08em] font-semibold text-caption"
            >
              {label}
            </V2Text>
          </V2Button>
          <V2Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            aria-expanded={isExpanded}
            aria-label={t("v2.nav.toggleSection", { section: label })}
            className="nav-arrow-el h-5 w-5 shrink-0 text-inherit opacity-70 hover:bg-transparent hover:opacity-100"
          >
            <ChevronRight
              size={12}
              strokeWidth={2}
              aria-hidden="true"
              className={cn(
                "transition-transform duration-200",
                isExpanded && "rotate-90",
              )}
            />
          </V2Button>
        </div>
      )}
      {!isCollapsed && !onLabelClick && (
        <div
          role="button"
          tabIndex={0}
          data-testid="v2-sidebar-section-header"
          onClick={handleToggle}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleToggle();
            }
          }}
          className="sidebar-label-el flex cursor-pointer items-center justify-between px-4 pt-2 pb-1 text-caption font-semibold text-sidebar-label uppercase tracking-[0.08em] select-none hover:text-[color:var(--sidebar-hover-fg,var(--foreground))] transition-colors"
        >
          <V2Text
            as="span"
            variant="label"
            truncate
            className="text-inherit uppercase tracking-[0.08em] font-semibold text-caption"
          >
            {label}
          </V2Text>
          <span
            className={cn(
              "nav-arrow-el ml-auto text-2xs opacity-70 flex-shrink-0 transition-transform duration-200",
              isExpanded && "rotate-90",
            )}
          >
            <ChevronRight size={12} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      )}

      <div
        data-testid="v2-sidebar-section-body"
        className="grid transition-[grid-template-rows] duration-200 ease-in-out"
        style={{
          gridTemplateRows: isExpanded || isCollapsed ? "1fr" : "0fr",
        }}
      >
        <div className="overflow-hidden space-y-0.5">{children}</div>
      </div>
    </div>
  );
};
