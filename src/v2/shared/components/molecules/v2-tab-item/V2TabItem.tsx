import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2PopoverSide } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  AppTooltip,
  V2Button,
  V2Text,
  V2Icon,
  X,
  Pin,
} from "@/v2/shared/components/atoms";
import { V2TabItemProps } from "./V2TabItem.type";

export const V2TabItem: React.FC<V2TabItemProps> = ({
  id,
  label,
  icon: Icon,
  isActive = false,
  isClosable = true,
  isPinned = false,
  showIconOnActiveOnly = true,
  isDragging = false,
  tooltipSide = V2PopoverSide.TOP,
  onClick,
  onClose,
  className,
  ...props
}) => {
  const { t } = useV2Translation();
  const closeTabAria = t("v2.tabBar.closeTab", {
    name: label,
    defaultValue: `Đóng tab ${label}`,
  });

  const EffectiveIcon = Icon ?? (isPinned ? Pin : undefined);
  const shouldRenderIcon = Boolean(
    EffectiveIcon && (isPinned || !showIconOnActiveOnly || isActive),
  );

  const tabNode = (
    <div
      role="tab"
      aria-selected={isActive}
      aria-label={isPinned ? label : undefined}
      data-active={isActive ? "true" : "false"}
      data-pinned={isPinned ? "true" : "false"}
      data-testid={`v2-tab-item-${id}`}
      onClick={onClick}
      className={cn(
        "v2-tab-item group relative flex h-6 items-center rounded-lg text-[11px] font-medium cursor-pointer transition-all duration-150 ease-out whitespace-nowrap select-none",
        isPinned ? "w-6 px-0 justify-center" : "gap-1.5 px-2.5",
        isActive
          ? "bg-[color:var(--tab-pill-active-bg,var(--primary))] text-[color:var(--tab-pill-active-fg,var(--primary-fg))] border border-[color:var(--tab-pill-active-border,transparent)] [box-shadow:var(--tab-pill-active-shadow,0_1px_2px_rgba(15,23,42,0.08))] font-semibold"
          : "text-[color:var(--tab-pill-inactive-fg,var(--muted-fg))] hover:text-[color:var(--tab-pill-hover-fg,var(--foreground))] hover:bg-[color:var(--tab-pill-hover-bg,var(--surface-hover))] border border-transparent",
        isDragging &&
          "opacity-50 scale-[1.02] shadow-md z-30 ring-1 ring-primary/20",
        className,
      )}
      {...props}
    >
      {EffectiveIcon && (
        <span
          data-testid="v2-tab-item-icon"
          className={cn(
            "flex-shrink-0 inline-flex items-center justify-center transition-all duration-150 ease-out",
            isPinned
              ? "w-3.5 h-3.5 opacity-100 text-inherit"
              : showIconOnActiveOnly
                ? isActive
                  ? "w-3.5 h-3.5 opacity-100 text-inherit"
                  : "w-0 h-0 opacity-0 overflow-hidden"
                : isActive
                  ? "w-3.5 h-3.5 opacity-100 text-inherit"
                  : "w-3.5 h-3.5 opacity-60 text-inherit group-hover:opacity-100",
          )}
          aria-hidden="true"
        >
          {shouldRenderIcon &&
            (React.isValidElement(EffectiveIcon) ? (
              EffectiveIcon
            ) : (
              <V2Icon icon={EffectiveIcon as any} size={14} className="block" />
            ))}
        </span>
      )}
      {isPinned ? (
        <span className="sr-only">{label}</span>
      ) : (
        <V2Text
          as="span"
          variant="body-sm"
          truncate
          className="max-w-[130px] text-inherit text-[11px] leading-[14px]"
        >
          {label}
        </V2Text>
      )}
      {isClosable && !isPinned && (
        <V2Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-4 p-0 rounded-md transition-all duration-150 ease-out flex items-center justify-center shrink-0",
            // Bình thường: thu gọn hoàn toàn để không chiếm layout width, lề 2 bên cân đối px-3
            "w-0 ml-0 opacity-0 overflow-hidden scale-75 pointer-events-none",
            // Khi hover tab: mở rộng mượt mà để hiển thị nút x
            "group-hover:w-4 group-hover:ml-1 group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto",
            isActive
              ? "hover:bg-current/15 text-inherit"
              : "hover:bg-[color:var(--tab-pill-hover-bg,var(--surface-hover))] text-inherit",
          )}
          aria-label={closeTabAria}
          onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }}
        >
          <V2Icon icon={X} size={12} aria-hidden="true" />
        </V2Button>
      )}
    </div>
  );

  if (!isPinned) {
    return tabNode;
  }

  return (
    <AppTooltip
      content={
        <span className="inline-flex items-center gap-1.5">
          <V2Icon
            icon={Pin}
            size={11}
            className="rotate-45 opacity-80"
            aria-hidden="true"
          />
          <V2Text as="span" variant="tab-pill" color="inherit">
            {label}
          </V2Text>
        </span>
      }
      side={tooltipSide}
      triggerOnFocus={false}
    >
      {tabNode}
    </AppTooltip>
  );
};
V2TabItem.displayName = "V2TabItem";
