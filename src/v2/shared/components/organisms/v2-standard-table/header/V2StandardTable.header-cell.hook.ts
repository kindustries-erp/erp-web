import { useCallback, useMemo, useState, type SyntheticEvent } from "react";
import type { DraggableSyntheticListeners } from "@dnd-kit/core";
import { useEllipsisTooltip } from "@/v2/shared/components/atoms/v2-tooltip";

/**
 * Popup filter render qua portal nhưng sự kiện React vẫn lan lên `<th>`: kéo chuột hoặc gõ phím
 * trong popup bị hiểu là kéo cột, `<th>` đổi cây con và popup bị gỡ. Chỉ nhận con trỏ nằm trong
 * chính `<th>`, và phím bấm khi `<th>` đang focus.
 */
export function guardHeaderDragListeners(
  listeners: DraggableSyntheticListeners,
): DraggableSyntheticListeners {
  if (!listeners) return listeners;
  return Object.fromEntries(
    Object.entries(listeners).map(([name, listener]) => [
      name,
      (event: SyntheticEvent<HTMLElement>) => {
        const target = event.target as Node;
        const isOwnEvent =
          name === "onKeyDown"
            ? target === event.currentTarget
            : event.currentTarget.contains(target);
        if (isOwnEvent) listener(event);
      },
    ]),
  );
}

export function useHeaderDragListeners(listeners: DraggableSyntheticListeners) {
  return useMemo(() => guardHeaderDragListeners(listeners), [listeners]);
}

/** Tooltip tiêu đề cột: không mở khi popup filter của cột đang mở (di chuột trong popup vẫn lan lên trigger) */
export function useHeaderCellTooltip(
  hasCustomTooltip: boolean,
  isFilterOpen: boolean,
) {
  const ellipsis = useEllipsisTooltip<HTMLDivElement>();
  const [customOpen, setCustomOpen] = useState(false);
  const setOpen = hasCustomTooltip ? setCustomOpen : ellipsis.onOpenChange;

  const onOpenChange = useCallback(
    (next: boolean) => setOpen(next && !isFilterOpen),
    [isFilterOpen, setOpen],
  );

  return {
    targetRef: ellipsis.targetRef,
    open: !isFilterOpen && (hasCustomTooltip ? customOpen : ellipsis.open),
    onOpenChange,
  };
}
