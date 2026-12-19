import { useCallback, useRef } from "react";
import {
  buildWorkflowFileName,
  canvasBounds,
  useWorkflowPdf,
  type WorkflowCanvasDefinition,
} from "@/v2/core/workflow";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { ERP_HOME_FILE_PREFIX } from "../data/erpHomeFile";
import type { ErpHomeCardGuide } from "../guide/erpHomeGuide.type";
import { buildErpHomeFullDocument } from "../guide/erpHomeGuideDocument";

/** Xuất PDF cả sơ đồ kèm hướng dẫn của mọi thẻ. */
export function useErpHomeExport(
  canvas: WorkflowCanvasDefinition,
  guides: ErpHomeCardGuide[],
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const container = useRef<HTMLDivElement | null>(null);
  const { exporting, busy, exportCanvas, guideLayer } = useWorkflowPdf(
    t("v2.erpHome.guide.page"),
  );
  const captureRef = useCallback((element: HTMLDivElement | null) => {
    container.current = element;
  }, []);

  const downloadPdf = async () => {
    if (!container.current || busy) return;
    try {
      await exportCanvas({
        format: "pdf",
        container: container.current,
        bounds: canvasBounds(canvas, { withHeading: true }),
        fileBaseName: buildWorkflowFileName(
          "toan-bo",
          new Date(),
          undefined,
          ERP_HOME_FILE_PREFIX,
        ),
        guide: buildErpHomeFullDocument(guides, t),
      });
    } catch {
      showToast({
        title: t("v2.erpHome.guide.pdfFailed"),
        variant: "destructive",
      });
    }
  };

  return { exporting, busy, captureRef, downloadPdf, guideLayer };
}
