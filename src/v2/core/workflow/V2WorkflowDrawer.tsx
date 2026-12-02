import React, { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Network } from "lucide-react";

import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";

import { canvasBounds } from "./canvasBounds";
import { buildGuide, flattenGuide } from "./guide/buildGuide";
import type { GuideSource, GuideUnit } from "./guide/guideTypes";
import { WorkflowGuideDocument } from "./guide/WorkflowGuideDocument";
import { buildWorkflowFileName, useWorkflowExport } from "./useWorkflowExport";
import { useV2WorkflowDrawer } from "./V2WorkflowDrawer.hook";
import { WorkflowCanvas } from "./WorkflowCanvas";
import type { WorkflowCanvasDefinition } from "./workflowTypes";
import type { WorkflowVersionList } from "./workflowVersions";

export interface V2WorkflowDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Các sơ đồ theo id (khi không chia phiên bản). Có `versions` thì lấy sơ đồ của bản đang xem. */
  canvases?: Record<string, WorkflowCanvasDefinition>;
  /** Thứ tự hiển thị trong ô chọn; phần tử đầu là mặc định. */
  order: string[];
  /** Các phiên bản sơ đồ, mới nhất trước; có thì toolbar hiện ô chọn Phiên bản. */
  versions?: WorkflowVersionList;
  /** Sơ đồ mở sẵn (mặc định là phần tử đầu của `order`). */
  initialCanvasId?: string;
  title: string;
  subtitle?: string;
  /** Nhãn ngắn của từng sơ đồ trong ô chọn (mặc định lấy tiêu đề sơ đồ). */
  canvasLabels?: Record<string, string>;
  /** Hàm dịch của host: nhận key và chuỗi mặc định (host tự quyết định namespace hoặc tiền tố). */
  t: (key: string, fallback: string) => string;
  /** Nội dung tài liệu hướng dẫn kèm file PDF (khi không chia phiên bản). Không có thì PDF chỉ chứa sơ đồ. */
  guide?: GuideSource;
}

/** Chờ 2 frame để React vẽ lại canvas (có khối tiêu đề) và xyflow đo lại node. */
function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

/**
 * Drawer xem sơ đồ quy trình dùng chung (V2): chọn sơ đồ ngay trên toolbar của canvas,
 * toàn màn hình, xuất PNG/PDF. Dữ liệu sơ đồ, chữ và tài liệu hướng dẫn do host cấp.
 */
export function V2WorkflowDrawer({
  open,
  onClose,
  canvases,
  order,
  versions,
  initialCanvasId,
  title,
  subtitle,
  canvasLabels,
  t,
  guide: guideSource,
}: V2WorkflowDrawerProps) {
  const view = useV2WorkflowDrawer({
    canvases,
    guide: guideSource,
    versions,
    order,
    initialCanvasId,
    canvasLabels,
    t,
  });
  const { activeId, canvas: activeCanvas, guide: activeGuide } = view;
  const [exporting, setExporting] = useState(false);
  const [guide, setGuide] = useState<{
    units: GuideUnit[];
    headerTitle: string;
  } | null>(null);
  const guideResolver = useRef<((pages: HTMLElement[]) => void) | null>(null);
  const captureElement = useRef<HTMLDivElement | null>(null);
  const { exporting: capturing, exportPng, exportPdf } = useWorkflowExport();

  const setCaptureElement = useCallback((element: HTMLDivElement | null) => {
    captureElement.current = element;
  }, []);

  const handleGuidePagesReady = useCallback((pages: HTMLElement[]) => {
    guideResolver.current?.(pages);
    guideResolver.current = null;
  }, []);

  /** Dựng tài liệu hướng dẫn ẩn và chờ các trang A4 sẵn sàng để chụp; không có tài liệu thì trả mảng rỗng. */
  const renderGuidePages = (canvas: WorkflowCanvasDefinition) =>
    new Promise<HTMLElement[]>((resolve) => {
      const document = activeGuide ? buildGuide(canvas, t, activeGuide) : null;
      if (!document) {
        resolve([]);
        return;
      }
      guideResolver.current = resolve;
      const headerTitle = view.versionLabel
        ? `${document.title} · ${view.versionLabel}`
        : document.title;
      setGuide({ units: flattenGuide(document), headerTitle });
    });

  const handleExport = async (format: "png" | "pdf") => {
    const container = captureElement.current;
    if (!container) return;
    const canvas = activeCanvas;
    const fileBaseName = buildWorkflowFileName(
      activeId,
      new Date(),
      view.version?.id,
    );

    setExporting(true);
    try {
      await waitForPaint();
      const bounds = canvasBounds(canvas, {
        withHeading: true,
        showRead: view.showRead,
      });
      if (format === "png") {
        await exportPng(container, bounds, fileBaseName);
      } else {
        const guidePages = await renderGuidePages(canvas);
        await exportPdf(container, bounds, fileBaseName, guidePages);
      }
    } finally {
      guideResolver.current = null;
      setGuide(null);
      setExporting(false);
    }
  };

  const busy = exporting || capturing;

  return (
    <>
      <V2StandardDrawer
        open={open}
        mode="view"
        onClose={onClose}
        title={title}
        subtitle={subtitle}
        icon={<Network className="h-4 w-4 text-violet-600" />}
        layout="1-column"
        size="xl"
        enableFullscreen
        leftPanel={
          <div className="p-4">
            <WorkflowCanvas
              canvas={activeCanvas}
              canvasOptions={view.canvasOptions}
              onSelectCanvas={view.selectCanvas}
              versionOptions={view.versionOptions}
              activeVersionId={view.version?.id}
              onSelectVersion={view.selectVersion}
              versionBanner={view.versionBanner}
              showRead={view.showRead}
              onToggleRead={view.toggleRead}
              exportMode={exporting}
              captureRef={setCaptureElement}
              t={t}
            />
          </div>
        }
        actions={[
          {
            label: t("workflow.drawer.exportPng", "Tải PNG"),
            onClick: () => void handleExport("png"),
            variant: "outline",
            loading: busy,
            disabled: busy,
          },
          {
            label: t("workflow.drawer.exportPdf", "Tải PDF"),
            onClick: () => void handleExport("pdf"),
            primary: true,
            loading: busy,
            disabled: busy,
          },
        ]}
      />
      {guide &&
        activeGuide &&
        createPortal(
          <WorkflowGuideDocument
            units={guide.units}
            headerTitle={guide.headerTitle}
            pageLabel={t(
              activeGuide.pageLabel.key,
              activeGuide.pageLabel.fallback,
            )}
            onPagesReady={handleGuidePagesReady}
          />,
          document.body,
        )}
    </>
  );
}
