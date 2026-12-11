import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import {
  type MiniCardBounds,
  useMiniCardTransform,
} from "@/v2/shared/hooks/useMiniCardTransform";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import { cn } from "@/v2/shared/utils/cn";
import { computeMiniViewPopoverBounds } from "./V2MiniViewPopoverWindow.helper";

export interface V2MiniViewPopoverWindowProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  closeAriaLabel: string;
  cardBounds: MiniCardBounds;
  zIndex: number;
  side?: V2PopoverSide;
  align?: V2PopoverAlign;
  onFocus?: () => void;
  children: React.ReactNode;
}

const stopScrollPropagation = (event: React.SyntheticEvent) =>
  event.stopPropagation();

/**
 * Cửa sổ Popover nổi trên desktop cho Mini View:
 * mặc định căn mép trên ngang với thẻ Mini View (`V2PopoverSide.RIGHT` + `V2PopoverAlign.START`),
 * hỗ trợ kéo thả vị trí (header) và resize 4 cạnh/góc ở 60fps.
 */
const POPOVER_MAX_WIDTH = 1280;
const POPOVER_MAX_HEIGHT = 860;

export const V2MiniViewPopoverWindow: React.FC<
  V2MiniViewPopoverWindowProps
> = ({
  open,
  onClose,
  title,
  closeAriaLabel,
  cardBounds,
  zIndex,
  side = V2PopoverSide.RIGHT,
  align = V2PopoverAlign.START,
  onFocus,
  children,
}) => {
  const { t } = useV2Translation();
  const [bounds, setBounds] = React.useState<MiniCardBounds>(() =>
    computeMiniViewPopoverBounds(cardBounds, { side, align }),
  );
  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      setBounds(computeMiniViewPopoverBounds(cardBounds, { side, align }));
    }
    wasOpenRef.current = open;
  }, [open, cardBounds, side, align]);

  const { cardRef, isTransforming, startDrag, startResize } =
    useMiniCardTransform({
      bounds,
      maxWidth: POPOVER_MAX_WIDTH,
      maxHeight: POPOVER_MAX_HEIGHT,
      onCommitBounds: (next) => setBounds((prev) => ({ ...prev, ...next })),
      onFocus,
    });

  if (!open || typeof document === "undefined") return null;

  const resizeLabel = t(
    "v2.miniView.resizePopoverHandle",
    "Kéo để đổi kích thước cửa sổ xem nhanh",
  );

  return createPortal(
    <div
      ref={cardRef}
      data-testid="v2-mini-view-popover-window"
      onPointerDown={() => onFocus?.()}
      onWheel={stopScrollPropagation}
      onTouchMove={stopScrollPropagation}
      style={{
        transform: `translate3d(${bounds.x}px, ${bounds.y}px, 0)`,
        width: `${bounds.width}px`,
        height: bounds.height !== null ? `${bounds.height}px` : undefined,
        zIndex,
        pointerEvents: "auto",
      }}
      className={cn(
        "fixed top-0 left-0 flex flex-col rounded-xl border border-border bg-popover text-popover-foreground shadow-xl",
        bounds.height === null && "max-h-[440px]",
        isTransforming && "select-none",
      )}
    >
      <div
        data-testid="v2-mini-view-popover-header"
        onPointerDown={startDrag}
        className="flex items-center justify-between gap-2 border-b border-border/60 px-3.5 py-2.5 cursor-grab active:cursor-grabbing shrink-0"
      >
        <V2Text variant="body-sm" weight="semibold" truncate>
          {title}
        </V2Text>
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          data-no-drag="true"
          aria-label={closeAriaLabel}
          onClick={onClose}
          className="h-6 w-6 shrink-0 text-muted-fg hover:text-foreground"
        >
          <V2Icon icon={X} size={14} />
        </V2Button>
      </div>

      <div className="flex flex-col flex-1 min-h-0 p-3.5 text-xs leading-relaxed overflow-hidden">
        {children}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={resizeLabel}
        onPointerDown={(e) => startResize("left", e)}
        className="absolute inset-y-2 left-0 w-1.5 cursor-ew-resize"
      />
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={resizeLabel}
        onPointerDown={(e) => startResize("right", e)}
        className="absolute inset-y-2 right-0 w-1.5 cursor-ew-resize"
      />
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label={resizeLabel}
        onPointerDown={(e) => startResize("bottom", e)}
        className="absolute inset-x-2 bottom-0 h-1.5 cursor-ns-resize"
      />
      <div
        data-testid="v2-mini-view-popover-resize-corner"
        onPointerDown={(e) => startResize("bottom-right", e)}
        className="absolute right-0 bottom-0 h-3 w-3 cursor-nwse-resize"
      />
    </div>,
    document.body,
  );
};
