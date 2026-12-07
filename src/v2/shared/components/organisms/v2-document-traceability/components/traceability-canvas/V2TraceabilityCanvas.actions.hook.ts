import type React from "react";
import { useEffect, useMemo, useRef } from "react";
import { useReactFlow } from "@xyflow/react";
import type { TraceabilityCanvasActions } from "../../types/traceability.flow.type";

/**
 * Bọc các callback của cha bằng hàm có tham chiếu ổn định: layout không tính lại
 * khi cha render lại với callback mới, chỉ đổi khi cha thêm/bớt một hành động.
 */
export function useStableCanvasActions(
  actions: TraceabilityCanvasActions,
): TraceabilityCanvasActions {
  const latest = useRef(actions);
  useEffect(() => {
    latest.current = actions;
  });

  const hasAddLink = Boolean(actions.onAddLink);
  const hasUnlink = Boolean(actions.onUnlinkNode);
  const hasOpen = Boolean(actions.onOpenDocument);
  const hasEditManual = Boolean(actions.onEditManualSettlement);

  return useMemo(
    () => ({
      onAddLink: hasAddLink
        ? (...args) => latest.current.onAddLink?.(...args)
        : undefined,
      onUnlinkNode: hasUnlink
        ? (node) => latest.current.onUnlinkNode?.(node)
        : undefined,
      onOpenDocument: hasOpen
        ? (node) => latest.current.onOpenDocument?.(node)
        : undefined,
      onEditManualSettlement: hasEditManual
        ? (node) => latest.current.onEditManualSettlement?.(node)
        : undefined,
    }),
    [hasAddLink, hasUnlink, hasOpen, hasEditManual],
  );
}

/** Tự động căn lại khung nhìn khi đổi sơ đồ, hướng bố cục, expand/collapse hoặc container resize */
export function useCanvasAutoFit(
  containerRef: React.RefObject<HTMLDivElement>,
  rootId: string,
  direction: string,
  isFullscreen: boolean,
  expandedNodeIds: Set<string>,
  collapsedGroupIds: Set<string>,
) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    const timer = setTimeout(
      () => fitView({ duration: 280, padding: 0.16 }),
      60,
    );
    return () => clearTimeout(timer);
  }, [
    rootId,
    direction,
    isFullscreen,
    expandedNodeIds,
    collapsedGroupIds,
    fitView,
  ]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (
        entry &&
        entry.contentRect.width > 50 &&
        entry.contentRect.height > 50
      ) {
        clearTimeout(timer);
        timer = setTimeout(
          () => fitView({ duration: 250, padding: 0.16 }),
          100,
        );
      }
    });
    observer.observe(el);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [containerRef, fitView]);
}
