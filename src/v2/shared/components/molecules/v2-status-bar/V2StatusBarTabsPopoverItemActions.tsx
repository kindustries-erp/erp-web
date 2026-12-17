import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import {
  V2Icon,
  ExternalLink,
  Pin,
  PinOff,
  X,
} from "@/v2/shared/components/atoms/v2-icon";

export interface V2StatusBarTabsPopoverItemActionsProps {
  tabId: string;
  isActive: boolean;
  isPinned: boolean;
  canClose: boolean;
  onPinToggle?: (tabId: string) => void;
  onOpenExternal?: (tabId: string) => void;
  onClose?: (tabId: string) => void;
}

/** Nhóm nút ghim, mở liên kết mới và đóng của một dòng tab trong Popover. */
export const V2StatusBarTabsPopoverItemActions: React.FC<
  V2StatusBarTabsPopoverItemActionsProps
> = ({
  tabId,
  isActive,
  isPinned,
  canClose,
  onPinToggle,
  onOpenExternal,
  onClose,
}) => {
  const { t } = useV2Translation();
  const pinLabel = isPinned
    ? t("v2.statusBar.tabsPopoverUnpin", "Bỏ ghim tab")
    : t("v2.statusBar.tabsPopoverPin", "Ghim tab");
  const openLinkLabel = t(
    "v2.statusBar.tabsPopoverOpenNewLink",
    "Mở trong liên kết mới",
  );
  const closeLabel = t("v2.statusBar.tabsPopoverClose", "Đóng tab");

  return (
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
          <V2Icon icon={isPinned ? PinOff : Pin} size={12} aria-hidden="true" />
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
  );
};
V2StatusBarTabsPopoverItemActions.displayName =
  "V2StatusBarTabsPopoverItemActions";
