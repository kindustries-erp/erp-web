import { useCallback, useRef } from "react";
import {
  buildWorkflowFileName,
  canvasBounds,
  useWorkflowPdf,
  type WorkflowCanvasDefinition,
} from "@/v2/core/workflow";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { HOME_FILE_PREFIX } from "../data/homeFile";
import type { HomeCardGuide } from "../guide/homeGuide.type";
import { buildHomeFullDocument } from "../guide/homeGuideDocument";

/** Xuất PDF tài liệu hướng dẫn toàn bộ quy trình ERP (kèm ảnh sơ đồ khi đang mở Canvas). */
export function useHomeExport(
  guides: HomeCardGuide[],
  canvas?: WorkflowCanvasDefinition,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const container = useRef<HTMLDivElement | null>(null);
  const { exporting, busy, exportCanvas, exportGuide, guideLayer } =
    useWorkflowPdf(t("v2.home.guide.page"));

  const captureRef = useCallback((element: HTMLDivElement | null) => {
    container.current = element;
  }, []);

  const downloadPdf = async () => {
    if (busy) return;
    const guide = buildHomeFullDocument(guides, t);
    const fileBaseName = buildWorkflowFileName(
      "toan-bo",
      new Date(),
      undefined,
      HOME_FILE_PREFIX,
    );
    try {
      if (canvas && container.current) {
        await exportCanvas({
          format: "pdf",
          container: container.current,
          bounds: canvasBounds(canvas, { withHeading: true }),
          fileBaseName,
          guide,
        });
        return;
      }
      await exportGuide(guide, fileBaseName);
    } catch {
      showToast({
        title: t("v2.home.guide.pdfFailed"),
        variant: "destructive",
      });
    }
  };

  return { exporting, busy, captureRef, downloadPdf, guideLayer };
}
