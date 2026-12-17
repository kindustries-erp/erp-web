import { useState, useCallback, useEffect, useRef } from "react";
import type * as React from "react";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";

export const MIN_DRAWER_WIDTH_PX = 360;
export const DEFAULT_DRAWER_MAX_MARGIN_PX = 48;

export interface UseDrawerResizeOptions {
  drawerId?: string;
  enabled?: boolean;
  isFullscreen?: boolean;
  controlledWidthPx?: number | null;
  onWidthChange?: (widthPx: number | null) => void;
  minWidthPx?: number;
  maxMarginPx?: number;
}

export function clampDrawerWidth(
  rawWidth: number,
  minWidthPx = MIN_DRAWER_WIDTH_PX,
  maxMarginPx = DEFAULT_DRAWER_MAX_MARGIN_PX,
): number {
  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1440;
  const maxWidth = Math.max(minWidthPx, viewportWidth - maxMarginPx);
  return Math.round(Math.min(Math.max(rawWidth, minWidthPx), maxWidth));
}

export function useDrawerResize({
  drawerId,
  enabled = true,
  isFullscreen = false,
  controlledWidthPx,
  onWidthChange,
  minWidthPx = MIN_DRAWER_WIDTH_PX,
  maxMarginPx = DEFAULT_DRAWER_MAX_MARGIN_PX,
}: UseDrawerResizeOptions) {
  const storedWidth = useV2DrawerDockStore((s) =>
    drawerId ? (s.widthOverrides[drawerId] ?? null) : null,
  );
  const setWidthOverride = useV2DrawerDockStore((s) => s.setWidthOverride);
  const [localWidth, setLocalWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  const widthPx =
    controlledWidthPx !== undefined
      ? controlledWidthPx
      : drawerId
        ? storedWidth
        : localWidth;

  const dragRef = useRef<{
    startX: number;
    startWidth: number;
    latestWidth: number;
    panelEl: HTMLElement | null;
    rafId: number | null;
  } | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const applyWidth = useCallback(
    (next: number | null) => {
      if (controlledWidthPx === undefined) {
        if (drawerId) setWidthOverride(drawerId, next);
        else setLocalWidth(next);
      }
      onWidthChange?.(next);
    },
    [controlledWidthPx, drawerId, setWidthOverride, onWidthChange],
  );

  const stopResizing = useCallback(() => {
    const active = dragRef.current;
    if (
      active?.rafId !== null &&
      active?.rafId !== undefined &&
      typeof cancelAnimationFrame === "function"
    ) {
      cancelAnimationFrame(active.rafId);
    }
    dragRef.current = null;
    setIsResizing(false);
    if (typeof document !== "undefined") {
      document.body.style.userSelect = "";
    }
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  useEffect(() => () => cleanupRef.current?.(), []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || isFullscreen || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const panelEl = e.currentTarget.parentElement;
      const currentWidth =
        panelEl?.getBoundingClientRect().width || widthPx || 640;

      dragRef.current = {
        startX: e.clientX,
        startWidth: currentWidth,
        latestWidth: currentWidth,
        panelEl,
        rafId: null,
      };
      setIsResizing(true);
      if (typeof document !== "undefined") {
        document.body.style.userSelect = "none";
      }

      const handleMove = (ev: PointerEvent) => {
        const current = dragRef.current;
        if (!current) return;
        const deltaX = current.startX - ev.clientX;
        const clamped = clampDrawerWidth(
          current.startWidth + deltaX,
          minWidthPx,
          maxMarginPx,
        );
        current.latestWidth = clamped;
        if (current.rafId === null) {
          current.rafId = requestAnimationFrame(() => {
            if (!dragRef.current) return;
            dragRef.current.rafId = null;
            if (dragRef.current.panelEl) {
              dragRef.current.panelEl.style.width = `${dragRef.current.latestWidth}px`;
            }
          });
        }
      };

      const handleUp = () => {
        const finalWidth = dragRef.current?.latestWidth ?? null;
        stopResizing();
        if (finalWidth !== null) {
          applyWidth(finalWidth);
        }
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleUp);
      cleanupRef.current = () => {
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
        window.removeEventListener("pointercancel", handleUp);
      };
    },
    [
      enabled,
      isFullscreen,
      widthPx,
      minWidthPx,
      maxMarginPx,
      applyWidth,
      stopResizing,
    ],
  );

  const handleDoubleClick = useCallback(() => {
    if (!enabled || isFullscreen) return;
    applyWidth(null);
  }, [enabled, isFullscreen, applyWidth]);

  return {
    widthPx,
    isResizing,
    handlePointerDown,
    handleDoubleClick,
  };
}
