import * as React from "react";
import {
  Maximize2,
  Minimize2,
  Minus,
  PictureInPicture2,
  Pin,
  PinOff,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { DrawerHeaderProps } from "./DrawerHeader.type";

type DrawerHeaderControlsProps = Pick<
  DrawerHeaderProps,
  | "headerExtra"
  | "onClose"
  | "onToggleEdit"
  | "isEditing"
  | "enableFullscreen"
  | "isFullscreen"
  | "onToggleFullscreen"
  | "enablePin"
  | "isPinned"
  | "onTogglePin"
  | "enableMinimize"
  | "onMinimize"
  | "enableMiniView"
  | "onSwitchToMiniView"
  | "collapsibleRightPanel"
  | "isRightPanelCollapsed"
  | "onToggleRightPanel"
  | "closeAriaLabel"
>;

export const DrawerHeaderControls: React.FC<DrawerHeaderControlsProps> = ({
  headerExtra,
  onClose,
  onToggleEdit,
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
  closeAriaLabel,
}) => {
  const { t } = useV2Translation();

  const panelAria = isRightPanelCollapsed
    ? t("v2.drawer.expandRightPanel", "Mở rộng cột thông tin phải")
    : t("v2.drawer.collapseRightPanel", "Thu gọn cột thông tin phải");

  const fullscreenAria = isFullscreen
    ? t("v2.drawer.exitFullscreen", "Thu nhỏ màn hình")
    : t("v2.drawer.fullscreen", "Toàn màn hình");

  const pinAria = isPinned
    ? t("v2.drawer.unpin", "Bỏ ghim ngăn kéo")
    : t("v2.drawer.pin", "Ghim ngăn kéo (vừa xem vừa thao tác trang)");

  const minimizeAria = t("v2.drawer.minimize", "Thu nhỏ vào góc dưới phải");
  const editLabel = t("v2.drawer.edit", "Chỉnh sửa");
  const editAria = t("v2.drawer.editMode", "Chuyển sang chế độ chỉnh sửa");

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {headerExtra}

      {onToggleEdit && !isEditing && (
        <V2Button
          type="button"
          variant="drawer-edit"
          onClick={onToggleEdit}
          aria-label={editAria}
          title={editAria}
          className="hidden h-7 px-2.5 py-0 sm:inline-flex"
        >
          {editLabel}
        </V2Button>
      )}

      {onToggleEdit && !isEditing && (
        <div
          data-testid="v2-drawer-header-divider"
          className="h-4 w-px bg-border/70 dark:bg-white/[0.08] mx-1 hidden sm:block shrink-0"
          aria-hidden="true"
        />
      )}

      {collapsibleRightPanel && onToggleRightPanel && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onToggleRightPanel}
          aria-label={panelAria}
          title={panelAria}
          className="hidden lg:inline-flex text-muted-fg hover:text-foreground cursor-pointer"
        >
          {isRightPanelCollapsed ? (
            <ChevronLeft className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </V2Button>
      )}

      {enablePin && onTogglePin && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onTogglePin}
          aria-label={pinAria}
          aria-pressed={isPinned}
          title={pinAria}
          className={cn(
            "hidden lg:inline-flex cursor-pointer",
            isPinned
              ? "bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary"
              : "text-muted-fg hover:text-foreground",
          )}
        >
          {isPinned ? (
            <PinOff className="w-3.5 h-3.5" />
          ) : (
            <Pin className="w-3.5 h-3.5" />
          )}
        </V2Button>
      )}

      {enableMinimize && onMinimize && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onMinimize}
          aria-label={minimizeAria}
          title={minimizeAria}
          className="text-muted-fg hover:text-foreground cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </V2Button>
      )}

      {enableMiniView && onSwitchToMiniView && !isEditing && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onSwitchToMiniView}
          aria-label={t("v2.miniView.openFromDrawer", "Thu sang Mini View")}
          title={t("v2.miniView.openFromDrawer", "Thu sang Mini View")}
          className="text-muted-fg hover:text-foreground cursor-pointer"
        >
          <PictureInPicture2 className="w-3.5 h-3.5" />
        </V2Button>
      )}

      {enableFullscreen && onToggleFullscreen && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onToggleFullscreen}
          aria-label={fullscreenAria}
          title={fullscreenAria}
          className="hidden lg:inline-flex text-muted-fg hover:text-foreground cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </V2Button>
      )}

      <V2Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={onClose}
        aria-label={closeAriaLabel || t("v2.drawer.closeDrawer", "Đóng")}
        className="text-muted-fg hover:text-foreground cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </V2Button>
    </div>
  );
};
