import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import {
  V2Icon,
  ExternalLink,
  FileText,
  Pin,
  PinOff,
  X,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2TabEntry } from "../v2-tab-bar";

export interface V2StatusBarTabsPopoverItemProps {
  tab: V2TabEntry;
  tabId: string;
  isActive: boolean;
  onSelect: () => void;
  onPinToggle?: (tabId: string) => void;
  onOpenExternal?: (tabId: string) => void;
  onClose?: (tabId: string) => void;
}

function renderTabIcon(icon: V2TabEntry["icon"]): React.ReactNode {
  if (!icon) {
    return <V2Icon icon={FileText} size={13} className="shrink-0 opacity-70" />;
  }
  if (React.isValidElement(icon)) {
    return <div className="shrink-0 flex items-center">{icon}</div>;
  }
  return (
    <V2Icon
      icon={icon as LucideIcon}
      size={13}
      className="shrink-0 opacity-80"
    />
  );
}

/** Một dòng tab trong Popover Footer kèm nút ghim, mở liên kết mới và đóng tab. */
export const V2StatusBarTabsPopoverItem: React.FC<
  V2StatusBarTabsPopoverItemProps
> = ({
  tab,
  tabId,
  isActive,
  onSelect,
  onPinToggle,
  onOpenExternal,
  onClose,
}) => {
  const { t } = useV2Translation();
  const isPinned = Boolean(tab.isPinned);
  const canClose = tab.isClosable !== false && !isPinned;
  const pinLabel = isPinned
    ? t("v2.statusBar.tabsPopoverUnpin", "Bỏ ghim tab")
    : t("v2.statusBar.tabsPopoverPin", "Ghim tab");
  const openLinkLabel = t(
    "v2.statusBar.tabsPopoverOpenNewLink",
    "Mở trong liên kết mới",
  );
  const closeLabel = t("v2.statusBar.tabsPopoverClose", "Đóng tab");

  return (
    <div
      data-testid={`status-bar-tab-item-${tabId}`}
      data-active={isActive ? "true" : "false"}
      className={cn(
        "group flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 transition-colors",
        isActive
          ? "bg-[color:var(--tab-pill-active-bg,var(--sidebar-active-bg))] text-[color:var(--tab-pill-active-fg,var(--sidebar-active-fg))] [box-shadow:var(--tab-pill-active-shadow,none)]"
          : "text-foreground hover:bg-surface-hover",
      )}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={onSelect}
        className="flex h-auto items-center justify-start gap-2 min-w-0 flex-1 px-0 py-0.5 text-left font-normal hover:bg-transparent focus-visible:outline-none"
      >
        {renderTabIcon(tab.icon)}
        <V2Text
          as="span"
          variant="body-sm"
          truncate
          className={cn(
            "flex-1 min-w-0 text-inherit",
            isActive ? "font-semibold" : "font-normal",
          )}
        >
          {tab.label}
        </V2Text>
        {isPinned && (
          <V2Icon
            icon={Pin}
            size={11}
            className={cn(
              "shrink-0",
              isActive ? "text-inherit opacity-80" : "text-primary opacity-75",
            )}
            aria-hidden="true"
          />
        )}
      </V2Button>

      <div className="flex items-center gap-0.5 shrink-0">
        {onPinToggle && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              onPinToggle(tabId);
            }}
            aria-label={pinLabel}
            title={pinLabel}
            className={cn(
              "h-6 w-6 p-0",
              isActive
                ? "text-inherit opacity-80 hover:opacity-100 hover:bg-current/10"
                : isPinned
                  ? "text-primary hover:text-primary"
                  : "text-muted-fg hover:text-foreground",
            )}
          >
            <V2Icon
              icon={isPinned ? PinOff : Pin}
              size={12}
              aria-hidden="true"
            />
          </V2Button>
        )}

        {onOpenExternal && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              onOpenExternal(tabId);
            }}
            aria-label={openLinkLabel}
            title={openLinkLabel}
            className={cn(
              "h-6 w-6 p-0",
              isActive
                ? "text-inherit opacity-80 hover:opacity-100 hover:bg-current/10"
                : "text-muted-fg hover:text-foreground",
            )}
          >
            <V2Icon icon={ExternalLink} size={12} aria-hidden="true" />
          </V2Button>
        )}

        {onClose && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={!canClose}
            onClick={(e) => {
              e.stopPropagation();
              if (canClose) onClose(tabId);
            }}
            aria-label={closeLabel}
            title={closeLabel}
            className={cn(
              "h-6 w-6 p-0 disabled:opacity-30",
              isActive
                ? "text-inherit opacity-80 hover:text-destructive hover:opacity-100"
                : "text-muted-fg hover:text-destructive",
            )}
          >
            <V2Icon icon={X} size={12} aria-hidden="true" />
          </V2Button>
        )}
      </div>
    </div>
  );
};
V2StatusBarTabsPopoverItem.displayName = "V2StatusBarTabsPopoverItem";
