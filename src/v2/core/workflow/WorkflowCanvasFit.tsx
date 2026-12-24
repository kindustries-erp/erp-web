import { useCallback, useEffect, useMemo } from "react";
import { useReactFlow, useStore, type CoordinateExtent } from "@xyflow/react";

import type { WorkflowBounds } from "./useWorkflowExport";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

/** Tùy chọn vừa khung lấy từ định nghĩa sơ đồ. */
export type WorkflowFitOptions = Pick<
  WorkflowCanvasDefinition,
  "fitMinZoom" | "fitWhole"
>;

/** Mức phóng của chế độ vừa theo chiều ngang: chữ không nhỏ hơn mức đọc được, không to quá cỡ gốc. */
const WIDTH_FIT_MIN_ZOOM = 0.7;
const WIDTH_FIT_MAX_ZOOM = 1.1;

export const widthFitZoom = (
  frameWidth: number,
  contentWidth: number,
  minZoom = WIDTH_FIT_MIN_ZOOM,
): number =>
  Math.min(WIDTH_FIT_MAX_ZOOM, Math.max(minZoom, frameWidth / contentWidth));

/** Thu nhỏ theo chiều dọc tối đa tới mức này để chữ còn đọc được; phần dư thì cuộn. */
const WHOLE_FIT_MIN_HEIGHT_ZOOM = 0.75;

/**
 * Vừa cả ngang lẫn dọc: không phóng quá cỡ gốc. Chiều ngang luôn hiện trọn (tới `minZoom`),
 * chiều dọc chỉ thu tới `WHOLE_FIT_MIN_HEIGHT_ZOOM`.
 */
export const wholeFitZoom = (
  frame: { width: number; height: number },
  content: { width: number; height: number },
  minZoom = WIDTH_FIT_MIN_ZOOM,
): number =>
  Math.min(
    1,
    Math.max(
      minZoom,
      Math.min(
        frame.width / content.width,
        Math.max(WHOLE_FIT_MIN_HEIGHT_ZOOM, frame.height / content.height),
      ),
    ),
  );

/**
 * Vùng được kéo. Sơ đồ nhỏ hơn khung thì thư viện tự canh giữa phần thừa ngay khi kéo,
 * lệch với vị trí lúc mở (sát mép trên, bản hòa vào trang còn sát mép trái) nên sơ đồ giật.
 * Nới vùng kéo bằng đúng phần khung còn thừa để hai vị trí trùng nhau.
 */
export const panExtent = (
  { x, y, width, height }: WorkflowBounds,
  frame: { width: number; height: number },
  zoom: number,
  alignStart = false,
): CoordinateExtent => {
  const scale = zoom > 0 ? zoom : 1;
  const right = alignStart ? Math.max(width, frame.width / scale) : width;
  const bottom = Math.max(height, frame.height / scale);
  return [
    [x, y],
    [x + right, y + bottom],
  ];
};

export function usePanExtent(
  bounds: WorkflowBounds,
  alignStart = false,
): CoordinateExtent {
  const frameWidth = useStore((state) => state.width);
  const frameHeight = useStore((state) => state.height);
  const zoom = useStore((state) => state.transform[2]);
  return useMemo(
    () =>
      panExtent(
        bounds,
        { width: frameWidth, height: frameHeight },
        zoom,
        alignStart,
      ),
    [bounds, frameWidth, frameHeight, zoom, alignStart],
  );
}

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
  { x, y, width, height }: WorkflowBounds,
  { fitMinZoom: minZoom, fitWhole }: WorkflowFitOptions = {},
  /** Bản hòa vào trang: mép trái sơ đồ trùng mép trái nội dung trang thay vì canh giữa. */
  alignStart = false,
): () => void {
  const { setViewport } = useReactFlow();
  const frameWidth = useStore((state) => state.width);
  const frameHeight = useStore((state) => state.height);

  return useCallback(() => {
    if (!frameWidth) return;
    const zoom =
      fitWhole && frameHeight
        ? wholeFitZoom(
            { width: frameWidth, height: frameHeight },
            { width, height },
            minZoom,
          )
        : widthFitZoom(frameWidth, width, minZoom);
    const spare = Math.max(0, frameWidth - width * zoom);
    const offset = alignStart ? 0 : spare / 2;
    void setViewport({ x: offset - x * zoom, y: -y * zoom, zoom });
  }, [
    frameWidth,
    frameHeight,
    setViewport,
    x,
    y,
    width,
    height,
    minZoom,
    fitWhole,
    alignStart,
  ]);
}

/** Tự vừa chiều ngang khi mở sơ đồ và khi khung đổi chiều rộng. */
export function FitWidthOnResize({
  bounds,
  options,
  alignStart,
}: {
  bounds: WorkflowBounds;
  options?: WorkflowFitOptions;
  alignStart?: boolean;
}) {
  const fitWidth = useFitWidth(bounds, options, alignStart);

  useEffect(() => {
    const frame = requestAnimationFrame(fitWidth);
    return () => cancelAnimationFrame(frame);
  }, [fitWidth]);

  return null;
}
