import { useEffect, useRef, useState, type ReactNode } from "react";

import { flattenGuide } from "./guide/buildGuide";
import type { GuideDocument } from "./guide/guideTypes";
import {
  useWorkflowExport,
  type GuideVectorPayload,
  type WorkflowBounds,
} from "./useWorkflowExport";

/** Chờ 2 frame để React vẽ lại canvas (có khối tiêu đề) và xyflow đo lại node. */
function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

interface CanvasExportJob {
  format: "png" | "pdf";
  container: HTMLElement;
  bounds: WorkflowBounds;
  fileBaseName: string;
  /** Tài liệu hướng dẫn đi kèm sơ đồ trong PDF. */
  guide?: GuideDocument | null;
  /** Dòng chữ đầu mỗi trang hướng dẫn; mặc định là tên tài liệu. */
  headerTitle?: string;
}

/**
 * Xuất sơ đồ và tài liệu hướng dẫn ra file. Phần hướng dẫn được vẽ trực tiếp dạng vector
 * bằng jsPDF (không qua HTML ẩn), giữ `guideLayer` để tương thích với các caller hiện có.
 */
export function useWorkflowPdf(pageLabel: string) {
  const [exporting, setExporting] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const {
    exporting: capturing,
    exportPng,
    exportPdf,
    exportGuidePdf,
  } = useWorkflowExport();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const toVectorPayload = (
    guide: GuideDocument | null | undefined,
    headerTitle?: string,
  ): GuideVectorPayload | null =>
    guide
      ? {
          units: flattenGuide(guide),
          headerTitle: headerTitle ?? guide.title,
          pageLabel,
        }
      : null;

  const run = async (
    job: (signal: AbortSignal) => Promise<void>,
    needsCanvasPaint: boolean,
  ) => {
    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;
    setExporting(true);
    try {
      if (needsCanvasPaint) {
        await waitForPaint();
      } else {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      if (!mountedRef.current || controller.signal.aborted) {
        throw new DOMException("Export view was closed", "AbortError");
      }
      await job(controller.signal);
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      if (mountedRef.current) {
        setExporting(false);
      }
    }
  };

  const exportCanvas = ({
    format,
    container,
    bounds,
    fileBaseName,
    guide,
    headerTitle,
  }: CanvasExportJob) =>
    run(async (signal) => {
      if (format === "png") {
        await exportPng(container, bounds, fileBaseName);
        return;
      }
      await exportPdf(
        container,
        bounds,
        fileBaseName,
        toVectorPayload(guide, headerTitle),
        signal,
      );
    }, true);

  const exportGuide = (guide: GuideDocument, fileBaseName: string) =>
    run(async (signal) => {
      const payload = toVectorPayload(guide);
      if (!payload) return;
      await exportGuidePdf(payload, fileBaseName, signal);
    }, false);

  const guideLayer: ReactNode = null;

  return {
    /** Đang chụp sơ đồ hoặc dựng tài liệu. */
    exporting,
    busy: exporting || capturing,
    exportCanvas,
    exportGuide,
    guideLayer,
  };
}
