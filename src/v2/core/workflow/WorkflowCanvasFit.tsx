import { useCallback, useEffect } from "react";
import { useReactFlow, useStore } from "@xyflow/react";

import type { WorkflowBounds } from "./useWorkflowExport";

/** Mức phóng của chế độ vừa theo chiều ngang: chữ không nhỏ hơn mức đọc được, không to quá cỡ gốc. */
const WIDTH_FIT_MIN_ZOOM = 0.7;
const WIDTH_FIT_MAX_ZOOM = 1.1;

export const widthFitZoom = (
  frameWidth: number,
  contentWidth: number,
  minZoom = WIDTH_FIT_MIN_ZOOM,
): number =>
  Math.min(WIDTH_FIT_MAX_ZOOM, Math.max(minZoom, frameWidth / contentWidth));

/** Fit lại toàn bộ sơ đồ khi khung đổi kích thước (vào/ra full screen, kéo drawer) hoặc đổi sơ đồ. */
export function FitOnResize({ canvasId }: { canvasId: string }) {
  const { fitView } = useReactFlow();
  const size = useStore((state) => `${state.width}x${state.height}`);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void fitView({ padding: 0.05, duration: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, [size, fitView, canvasId]);

  return null;
}

/** Đưa sơ đồ về vừa chiều ngang và đứng ở đầu; phần dưới xem bằng cách cuộn. */
export function useFitWidth(
  { x, y, width }: WorkflowBounds,
  minZoom?: number,
  /** Bản hòa vào trang: mép trái sơ đồ trùng mép trái nội dung trang thay vì canh giữa. */
  alignStart = false,
): () => void {
  const { setViewport } = useReactFlow();
  const frameWidth = useStore((state) => state.width);

  return useCallback(() => {
    if (!frameWidth) return;
    const zoom = widthFitZoom(frameWidth, width, minZoom);
    const spare = Math.max(0, frameWidth - width * zoom);
    const offset = alignStart ? 0 : spare / 2;
    void setViewport({ x: offset - x * zoom, y: -y * zoom, zoom });
  }, [frameWidth, setViewport, x, y, width, minZoom, alignStart]);
}

/** Tự vừa chiều ngang khi mở sơ đồ và khi khung đổi chiều rộng. */
export function FitWidthOnResize({
  bounds,
  minZoom,
  alignStart,
}: {
  bounds: WorkflowBounds;
  minZoom?: number;
  alignStart?: boolean;
}) {
  const fitWidth = useFitWidth(bounds, minZoom, alignStart);

  useEffect(() => {
    const frame = requestAnimationFrame(fitWidth);
    return () => cancelAnimationFrame(frame);
  }, [fitWidth]);

  return null;
}
