import type { MiniCardBounds } from "@/v2/shared/hooks/useMiniCardTransform";
import { clampMiniViewBounds } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";

export const MINI_VIEW_POPOVER_DEFAULT_WIDTH = 380;
export const MINI_VIEW_POPOVER_GAP = 8;
const POPOVER_FALLBACK_HEIGHT = 360;

export interface ComputePopoverBoundsOptions {
  side?: V2PopoverSide;
  align?: V2PopoverAlign;
  defaultWidth?: number;
  viewportWidth?: number;
  viewportHeight?: number;
}

/**
 * Tính vị trí khởi tạo của cửa sổ Popover gắn với thẻ Mini View:
 * mặc định mở bên phải thẻ (`V2PopoverSide.RIGHT`) và căn mép trên (`V2PopoverAlign.START`),
 * tự chuyển sang trái nếu sát mép phải màn hình.
 */
export function computeMiniViewPopoverBounds(
  card: Pick<MiniCardBounds, "x" | "y" | "width" | "height">,
  options: ComputePopoverBoundsOptions = {},
): MiniCardBounds {
  const {
    side = V2PopoverSide.RIGHT,
    align = V2PopoverAlign.START,
    defaultWidth = MINI_VIEW_POPOVER_DEFAULT_WIDTH,
    viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1440,
    viewportHeight = typeof window !== "undefined" ? window.innerHeight : 900,
  } = options;

  const cardHeight = card.height ?? 260;
  const gap = MINI_VIEW_POPOVER_GAP;
  let x = card.x + card.width + gap;
  let y = card.y;

  if (side === V2PopoverSide.RIGHT) {
    const rightX = card.x + card.width + gap;
    const leftX = card.x - defaultWidth - gap;
    x =
      rightX + defaultWidth <= viewportWidth - gap
        ? rightX
        : leftX >= gap
          ? leftX
          : rightX;
  } else if (side === V2PopoverSide.LEFT) {
    const leftX = card.x - defaultWidth - gap;
    const rightX = card.x + card.width + gap;
    x = leftX >= gap ? leftX : rightX;
  } else if (side === V2PopoverSide.BOTTOM) {
    x = card.x;
    y = card.y + cardHeight + gap;
  } else if (side === V2PopoverSide.TOP) {
    x = card.x;
    y = card.y - POPOVER_FALLBACK_HEIGHT - gap;
  }

  if (side === V2PopoverSide.LEFT || side === V2PopoverSide.RIGHT) {
    if (align === V2PopoverAlign.CENTER) {
      y = card.y + Math.round((cardHeight - POPOVER_FALLBACK_HEIGHT) / 2);
    } else if (align === V2PopoverAlign.END) {
      y = card.y + cardHeight - POPOVER_FALLBACK_HEIGHT;
    } else {
      y = card.y;
    }
  } else if (align === V2PopoverAlign.CENTER) {
    x = card.x + Math.round((card.width - defaultWidth) / 2);
  } else if (align === V2PopoverAlign.END) {
    x = card.x + card.width - defaultWidth;
  }

  return clampMiniViewBounds({
    x,
    y,
    width: defaultWidth,
    height: null,
    viewportWidth,
    viewportHeight,
  });
}
