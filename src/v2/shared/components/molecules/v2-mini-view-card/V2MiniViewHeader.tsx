import * as React from "react";
import { GripVertical, Lock, Minus, Pin, PinOff, X } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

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

      <div className="flex items-center gap-0.5 shrink-0" data-no-drag>
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onTogglePin}
          aria-pressed={isPinned}
          aria-label={pinLabel}
          title={pinLabel}
          className={cn(
            "h-6 w-6",
            isPinned && "bg-primary/10 text-primary hover:bg-primary/20",
          )}
        >
          {isPinned ? (
            <PinOff className="h-3 w-3" />
          ) : (
            <Pin className="h-3 w-3" />
          )}
        </V2Button>

        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onMinimize}
          aria-label={t(
            "v2.miniView.minimize",
            "Thu nhỏ vào dock góc dưới phải",
          )}
          title={t("v2.miniView.minimize", "Thu nhỏ vào dock góc dưới phải")}
          className="h-6 w-6"
        >
          <Minus className="h-3 w-3" />
        </V2Button>

        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={isPinned}
          onClick={onClose}
          aria-label={closeLabel}
          title={closeLabel}
          className={cn("h-6 w-6", isPinned && "opacity-45 cursor-not-allowed")}
        >
          {isPinned ? <Lock className="h-3 w-3" /> : <X className="h-3 w-3" />}
        </V2Button>
      </div>
    </div>
  );
};
