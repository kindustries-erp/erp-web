import { useCallback, useEffect, useRef, useState } from "react";
import type * as React from "react";
import { clampMiniViewBounds } from "../stores/useV2MiniViewStore";

export type MiniCardResizeEdge = "left" | "right" | "bottom" | "bottom-right";

export interface MiniCardBounds {
  x: number;
  y: number;
  width: number;
  height: number | null;
}

export interface UseMiniCardTransformOptions {
  bounds: MiniCardBounds;
  maxWidth?: number;
  maxHeight?: number;
  onCommitBounds: (next: Partial<MiniCardBounds>) => void;
  onFocus?: () => void;
}

/**
 * Kéo thả vị trí & đổi kích thước thẻ Mini View ở 60fps:
 * mutate trực tiếp DOM qua `requestAnimationFrame`, chỉ commit vào store khi thả chuột (`pointerup`).
 */
export function useMiniCardTransform({
  bounds,
  maxWidth,
  maxHeight,
  onCommitBounds,
  onFocus,
}: UseMiniCardTransformOptions) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isTransforming, setIsTransforming] = useState(false);
  const rafRef = useRef<number | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelRaf();
      cleanupRef.current?.();
    };
  }, [cancelRaf]);

  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, input, [data-no-drag]")) return;

      e.preventDefault();
      onFocus?.();
      const startX = e.clientX;
      const startY = e.clientY;
      const origin = boundsRef.current;
      let latest = { x: origin.x, y: origin.y };

      setIsTransforming(true);
      if (typeof document !== "undefined") {
        document.body.style.userSelect = "none";
      }

      const flushDom = () => {
        rafRef.current = null;
        if (!cardRef.current) return;
        cardRef.current.style.transform = `translate3d(${latest.x}px, ${latest.y}px, 0)`;
      };

      const onMove = (ev: PointerEvent) => {
        const clamped = clampMiniViewBounds({
          x: origin.x + (ev.clientX - startX),
          y: origin.y + (ev.clientY - startY),
          width: origin.width,
          height: cardRef.current?.offsetHeight ?? origin.height,
          maxWidth,
          maxHeight,
        });
        latest = { x: clamped.x, y: clamped.y };
        if (rafRef.current === null) {
          rafRef.current = requestAnimationFrame(flushDom);
        }
      };

      const onUp = () => {
        cancelRaf();
        cleanupRef.current?.();
        cleanupRef.current = null;
        setIsTransforming(false);
        if (typeof document !== "undefined") {
          document.body.style.userSelect = "";
        }
        onCommitBounds(latest);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      cleanupRef.current = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };
    },
    [cancelRaf, maxHeight, maxWidth, onCommitBounds, onFocus],
  );

  const startResize = useCallback(
    (edge: MiniCardResizeEdge, e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      onFocus?.();

      const startX = e.clientX;
      const startY = e.clientY;
      const origin = boundsRef.current;
      const currentHeight =
        cardRef.current?.offsetHeight ?? origin.height ?? 260;
      let latest: MiniCardBounds = { ...origin };

      setIsTransforming(true);
      if (typeof document !== "undefined") {
        document.body.style.userSelect = "none";
      }

      const flushDom = () => {
        rafRef.current = null;
        const el = cardRef.current;
        if (!el) return;
        el.style.transform = `translate3d(${latest.x}px, ${latest.y}px, 0)`;
        el.style.width = `${latest.width}px`;
        if (latest.height !== null) {
          el.style.height = `${latest.height}px`;
        }
      };

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const rawWidth =
          edge === "left"
            ? origin.width - dx
            : origin.width + (edge === "bottom" ? 0 : dx);
        const rawX = edge === "left" ? origin.x + dx : origin.x;
        const rawHeight =
          edge === "bottom" || edge === "bottom-right"
            ? currentHeight + dy
            : origin.height;

        const clamped = clampMiniViewBounds({
          x: rawX,
          y: origin.y,
          width: rawWidth,
          height: rawHeight,
          maxWidth,
          maxHeight,
        });
        latest = {
          x:
            edge === "left"
              ? origin.x + (origin.width - clamped.width)
              : clamped.x,
          y: clamped.y,
          width: clamped.width,
          height: clamped.height,
        };
        if (rafRef.current === null) {
          rafRef.current = requestAnimationFrame(flushDom);
        }
      };

      const onUp = () => {
        cancelRaf();
        cleanupRef.current?.();
        cleanupRef.current = null;
        setIsTransforming(false);
        if (typeof document !== "undefined") {
          document.body.style.userSelect = "";
        }
        onCommitBounds(latest);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      cleanupRef.current = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };
    },
    [cancelRaf, maxHeight, maxWidth, onCommitBounds, onFocus],
  );

  return {
    cardRef,
    isTransforming,
    startDrag,
    startResize,
  };
}
