import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { flattenGuide } from "./guide/buildGuide";
import type { GuideDocument, GuideUnit } from "./guide/guideTypes";
import { WorkflowGuideDocument } from "./guide/WorkflowGuideDocument";
import { useWorkflowExport, type WorkflowBounds } from "./useWorkflowExport";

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
 * Xuất sơ đồ và tài liệu hướng dẫn ra file. Nơi dùng phải render `guideLayer`
 * (các trang A4 dựng ngoài màn hình để chụp) và truyền `exporting` cho `exportMode` của sơ đồ.
 */
export function useWorkflowPdf(pageLabel: string) {
  const [exporting, setExporting] = useState(false);
  const [pending, setPending] = useState<{
    units: GuideUnit[];
    headerTitle: string;
  } | null>(null);
  const resolver = useRef<((pages: HTMLElement[]) => void) | null>(null);
  const rejecter = useRef<((reason: Error) => void) | null>(null);
  const {
    exporting: capturing,
    exportPng,
    exportPdf,
    exportGuidePdf,
  } = useWorkflowExport();

  // Rời trang khi tài liệu chưa dựng xong thì các trang sẽ không bao giờ sẵn sàng.
  useEffect(
    () => () => rejecter.current?.(new Error("Export view was closed")),
    [],
  );

  const handlePagesReady = useCallback((pages: HTMLElement[]) => {
    resolver.current?.(pages);
    resolver.current = null;
  }, []);

  const renderGuidePages = (
    guide: GuideDocument | null | undefined,
    headerTitle?: string,
  ) =>
    new Promise<HTMLElement[]>((resolve, reject) => {
      if (!guide) {
        resolve([]);
        return;
      }
      resolver.current = resolve;
      rejecter.current = reject;
      setPending({
        units: flattenGuide(guide),
        headerTitle: headerTitle ?? guide.title,
      });
    });

  const run = async (job: () => Promise<void>) => {
    setExporting(true);
    try {
      await waitForPaint();
      await job();
    } finally {
      resolver.current = null;
      rejecter.current = null;
      setPending(null);
      setExporting(false);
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
    run(async () => {
      if (format === "png") {
        await exportPng(container, bounds, fileBaseName);
        return;
      }
      const pages = await renderGuidePages(guide, headerTitle);
      await exportPdf(container, bounds, fileBaseName, pages);
    });

  const exportGuide = (guide: GuideDocument, fileBaseName: string) =>
    run(async () => {
      await exportGuidePdf(await renderGuidePages(guide), fileBaseName);
    });

  const guideLayer: ReactNode =
    pending &&
    createPortal(
      <WorkflowGuideDocument
        units={pending.units}
        headerTitle={pending.headerTitle}
        pageLabel={pageLabel}
        onPagesReady={handlePagesReady}
      />,
      document.body,
    );

  return {
    /** Đang chụp sơ đồ hoặc dựng tài liệu. */
    exporting,
    busy: exporting || capturing,
    exportCanvas,
    exportGuide,
    guideLayer,
  };
}
