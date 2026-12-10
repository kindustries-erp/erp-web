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
import { AppTooltip } from "@/v2/shared/components/atoms";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { cn } from "@/v2/shared/utils/cn";
import type { DrawerHeaderProps } from "./DrawerHeader.type";

const DRAWER_HEADER_CONTROLS_CONFIG = {
  editBtnClass: "hidden h-7 px-2.5 py-0 sm:inline-flex",
  dividerClass:
    "h-4 w-px bg-border/70 dark:bg-white/[0.08] mx-1 hidden sm:block shrink-0",
  iconBtnSize: "icon-xs" as const,
  iconClass: "w-3.5 h-3.5",
} as const;

interface HeaderIconActionProps {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
  className?: string;
  ariaPressed?: boolean;
}

const HeaderIconAction: React.FC<HeaderIconActionProps> = ({
  label,
  onClick,
  icon,
  className,
  ariaPressed,
}) => (
  <AppTooltip
    content={label}
    side={V2PopoverSide.BOTTOM}
    triggerOnFocus={false}
  >
    <V2Button
      type="button"
      variant="ghost"
      size={DRAWER_HEADER_CONTROLS_CONFIG.iconBtnSize}
      onClick={onClick}
      aria-label={label}
      aria-pressed={ariaPressed}
      className={cn("cursor-pointer", className)}
    >
      {icon}
    </V2Button>
  </AppTooltip>
);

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
        <AppTooltip
          content={editAria}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="drawer-edit"
            onClick={onToggleEdit}
            aria-label={editAria}
            className={DRAWER_HEADER_CONTROLS_CONFIG.editBtnClass}
          >
            {editLabel}
          </V2Button>
        </AppTooltip>
      )}

      {onToggleEdit && !isEditing && (
        <div
          data-testid="v2-drawer-header-divider"
          className={DRAWER_HEADER_CONTROLS_CONFIG.dividerClass}
          aria-hidden="true"
        />
      )}

      {collapsibleRightPanel && onToggleRightPanel && (
        <HeaderIconAction
          label={panelAria}
          onClick={onToggleRightPanel}
          className="hidden lg:inline-flex text-muted-fg hover:text-foreground"
          icon={
            isRightPanelCollapsed ? (
              <ChevronLeft
                className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass}
              />
            ) : (
              <ChevronRight
                className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass}
              />
            )
          }
        />
      )}

      {enablePin && onTogglePin && (
        <HeaderIconAction
          label={pinAria}
          onClick={onTogglePin}
          ariaPressed={isPinned}
          className={cn(
            "hidden lg:inline-flex",
            isPinned
              ? "bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary"
              : "text-muted-fg hover:text-foreground",
          )}
          icon={
            isPinned ? (
              <PinOff className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />
            ) : (
              <Pin className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />
            )
          }
        />
      )}

      {enableMinimize && onMinimize && (
        <HeaderIconAction
          label={minimizeAria}
          onClick={onMinimize}
          className="text-muted-fg hover:text-foreground"
          icon={<Minus className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />}
        />
      )}

      {enableMiniView && onSwitchToMiniView && !isEditing && (
        <HeaderIconAction
          label={t("v2.miniView.openFromDrawer", "Thu sang Mini View")}
          onClick={onSwitchToMiniView}
          className="text-muted-fg hover:text-foreground"
          icon={
            <PictureInPicture2
              className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass}
            />
          }
        />
      )}

      {enableFullscreen && onToggleFullscreen && (
        <HeaderIconAction
          label={fullscreenAria}
          onClick={onToggleFullscreen}
          className="hidden lg:inline-flex text-muted-fg hover:text-foreground"
          icon={
            isFullscreen ? (
              <Minimize2 className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />
            ) : (
              <Maximize2 className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />
            )
          }
        />
      )}

      <HeaderIconAction
        label={closeAriaLabel || t("v2.drawer.closeDrawer", "Đóng")}
        onClick={onClose}
        className="text-muted-fg hover:text-foreground"
        icon={<X className={DRAWER_HEADER_CONTROLS_CONFIG.iconClass} />}
      />
    </div>
  );
};
