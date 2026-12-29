import * as React from "react";
import { useEllipsisTooltip } from "@/v2/shared/components/atoms/v2-tooltip";

const HOVER_TOOLTIP_DELAY_MS = 350;
/** Cuộn cảm ứng hoặc kéo thả kết thúc bằng `pointercancel`, không có `pointerup` */
const POINTER_END_EVENTS = ["pointerup", "pointercancel"] as const;

/** Popover trong ô render qua portal nhưng sự kiện React vẫn lan lên `<td>`: chỉ nhận sự kiện nằm trong chính ô. */
const isOwnEvent = (event: React.SyntheticEvent<HTMLElement>) =>
  event.currentTarget.contains(event.target as Node);

/** Tooltip hiện đủ chữ của ô bị cắt "…": mở khi rê đủ delay hoặc focus bằng bàn phím, đóng khi bấm hoặc rời focus. */
export function useV2TableDataCellTooltip() {
  const { targetRef, open, onOpenChange, truncatedText } =
    useEllipsisTooltip<HTMLTableCellElement>({ ignoreNested: true });
  const hoverTimerRef = React.useRef<ReturnType<typeof setTimeout>>();
  const isPointerDownRef = React.useRef(false);

  const clearHoverTimer = React.useCallback(
    () => clearTimeout(hoverTimerRef.current),
    [],
  );
  const releasePointer = React.useCallback(() => {
    isPointerDownRef.current = false;
  }, []);

  React.useEffect(
    () => () => {
      clearHoverTimer();
      POINTER_END_EVENTS.forEach((name) =>
        document.removeEventListener(name, releasePointer),
      );
    },
    [clearHoverTimer, releasePointer],
  );

  const cellHandlers = React.useMemo(
    () => ({
      onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
        if (!isOwnEvent(event)) return;
        clearHoverTimer();
        hoverTimerRef.current = setTimeout(
          () => onOpenChange(true),
          HOVER_TOOLTIP_DELAY_MS,
        );
      },
      onMouseLeave: clearHoverTimer,
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        if (!isOwnEvent(event)) return;
        isPointerDownRef.current = true;
        POINTER_END_EVENTS.forEach((name) =>
          document.addEventListener(name, releasePointer, { once: true }),
        );
        clearHoverTimer();
        onOpenChange(false);
      },
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        if (isOwnEvent(event) && !isPointerDownRef.current) onOpenChange(true);
      },
      onBlur: () => onOpenChange(false),
    }),
    [clearHoverTimer, onOpenChange, releasePointer],
  );

  return { targetRef, open, onOpenChange, truncatedText, cellHandlers };
}
