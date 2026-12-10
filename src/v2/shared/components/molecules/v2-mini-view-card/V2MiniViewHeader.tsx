import * as React from "react";
import { GripVertical, Lock, Minus, Pin, PinOff, X } from "lucide-react";
import {
  AppTooltip,
  V2Badge,
  V2Button,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { cn } from "@/v2/shared/utils/cn";

const MINI_VIEW_HEADER_CONTROLS_CONFIG = {
  actionGroupClass: "flex items-center gap-0.5 shrink-0",
  iconBtnSize: "icon-xs" as const,
  iconBtnClass: "h-6 w-6",
  iconClass: "h-3 w-3",
} as const;

export interface V2MiniViewHeaderProps {
  title: string;
  subtitle?: string;
  statusLabel?: string;
  icon?: React.ReactNode;
  isPinned: boolean;
  onDragStart: (e: React.PointerEvent<HTMLElement>) => void;
  onTogglePin: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

export const V2MiniViewHeader: React.FC<V2MiniViewHeaderProps> = ({
  title,
  subtitle,
  statusLabel,
  icon,
  isPinned,
  onDragStart,
  onTogglePin,
  onMinimize,
  onClose,
}) => {
  const { t } = useV2Translation();

  const pinLabel = isPinned
    ? t("v2.miniView.unpin", "Bỏ ghim thẻ")
    : t("v2.miniView.pin", "Ghim thẻ (luôn nổi trên cùng & khóa đóng nhầm)");

  const closeLabel = isPinned
    ? t("v2.miniView.closeLockedByPin", "Bỏ ghim trước khi đóng thẻ")
    : t("v2.miniView.closeCard", "Đóng Mini View");

  return (
    <div
      data-testid="v2-mini-view-drag-header"
      aria-label={t("v2.miniView.dragHandle", "Kéo để di chuyển thẻ Mini View")}
      onPointerDown={onDragStart}
      className={cn(
        "flex items-center justify-between gap-2 border-b border-border/70 px-3 py-2",
        "cursor-grab active:cursor-grabbing select-none bg-muted/35 rounded-t-xl",
      )}
    >
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        {icon && <span className="shrink-0 text-primary">{icon}</span>}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <V2Text
              as="span"
              variant="body-sm"
              weight="semibold"
              className="truncate block"
            >
              {title}
            </V2Text>
            {statusLabel && (
              <V2Badge
                variant="outline"
                className="shrink-0 text-[10px] px-1.5 py-0 h-4"
              >
                {statusLabel}
              </V2Badge>
            )}
            {isPinned && (
              <V2Badge
                variant="secondary"
                data-testid="v2-mini-view-pinned-badge"
                className="shrink-0 text-[10px] px-1.5 py-0 h-4 gap-0.5 bg-primary/15 text-primary border-primary/30"
              >
                <Pin className="h-2.5 w-2.5" />
                {t("v2.miniView.pinnedBadge", "Đã ghim")}
              </V2Badge>
            )}
          </div>
          {subtitle && (
            <V2Text
              as="span"
              variant="caption"
              color="muted"
              className="truncate block"
            >
              {subtitle}
            </V2Text>
          )}
        </div>
      </div>

      <div
        className={MINI_VIEW_HEADER_CONTROLS_CONFIG.actionGroupClass}
        data-no-drag
      >
        <AppTooltip
          content={pinLabel}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnSize}
            onClick={onTogglePin}
            aria-pressed={isPinned}
            aria-label={pinLabel}
            className={cn(
              MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnClass,
              isPinned && "bg-primary/10 text-primary hover:bg-primary/20",
            )}
          >
            {isPinned ? (
              <PinOff className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconClass} />
            ) : (
              <Pin className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconClass} />
            )}
          </V2Button>
        </AppTooltip>

        <AppTooltip
          content={t("v2.miniView.minimize", "Thu nhỏ vào dock góc dưới phải")}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnSize}
            onClick={onMinimize}
            aria-label={t(
              "v2.miniView.minimize",
              "Thu nhỏ vào dock góc dưới phải",
            )}
            className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnClass}
          >
            <Minus className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconClass} />
          </V2Button>
        </AppTooltip>

        <AppTooltip
          content={closeLabel}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnSize}
            disabled={isPinned}
            onClick={onClose}
            aria-label={closeLabel}
            className={cn(
              MINI_VIEW_HEADER_CONTROLS_CONFIG.iconBtnClass,
              isPinned && "opacity-45 cursor-not-allowed",
            )}
          >
            {isPinned ? (
              <Lock className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconClass} />
            ) : (
              <X className={MINI_VIEW_HEADER_CONTROLS_CONFIG.iconClass} />
            )}
          </V2Button>
        </AppTooltip>
      </div>
    </div>
  );
};
