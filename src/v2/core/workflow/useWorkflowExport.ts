import { useCallback, useState } from "react";

import { jsPDF } from "jspdf";

import {
  loadV2PdfFonts,
  registerV2PdfFonts,
} from "@/v2/shared/utils/v2PdfFonts";
import { renderGuideVectorPdf } from "./guide/guidePdfVector";
import {
  addPngToPdf,
  buildWorkflowFileName,
  captureGraph,
  fitImageToPage,
  PDF_CANVAS_PIXEL_RATIO,
  PNG_PIXEL_RATIO,
  triggerDownload,
  unionBounds,
  type GuideVectorPayload,
  type WorkflowBounds,
} from "./workflowExportHelpers";

export {
  addPngToPdf,
  buildWorkflowFileName,
  fitImageToPage,
  unionBounds,
  type GuideVectorPayload,
  type WorkflowBounds,
};

/** Hook điều phối xuất sơ đồ Canvas (PNG/PDF) và tài liệu hướng dẫn vector (PDF). */
export function useWorkflowExport() {
  const [exporting, setExporting] = useState(false);

  const exportPng = useCallback(
    async (
      container: HTMLElement,
      bounds: WorkflowBounds,
      fileBaseName: string,
    ) => {
      setExporting(true);
      try {
        const dataUrl = await captureGraph(container, bounds, PNG_PIXEL_RATIO);
        triggerDownload(dataUrl, `${fileBaseName}.png`);
      } finally {
        setExporting(false);
      }
    },
    [],
  );

  const exportPdf = useCallback(
    async (
      container: HTMLElement,
      bounds: WorkflowBounds,
      fileBaseName: string,
      guide?: GuideVectorPayload | null,
      signal?: AbortSignal,
    ) => {
      setExporting(true);
      try {
        const fonts = guide ? await loadV2PdfFonts(signal) : null;
        if (signal?.aborted) {
          throw new DOMException("Export aborted", "AbortError");
        }
        const dataUrl = await captureGraph(
          container,
          bounds,
          PDF_CANVAS_PIXEL_RATIO,
        );
        const fitted = fitImageToPage(bounds.width, bounds.height);
        const pdf = new jsPDF({
          orientation: fitted.orientation,
          unit: "mm",
          format: "a3",
        });
        addPngToPdf(pdf, dataUrl, fitted);
        if (guide && fonts) {
          registerV2PdfFonts(pdf, fonts);
          renderGuideVectorPdf(pdf, guide.units, {
            headerTitle: guide.headerTitle,
            pageLabel: guide.pageLabel,
            pageOffset: 1,
          });
        }
        pdf.save(`${fileBaseName}.pdf`);
      } finally {
        setExporting(false);
      }
    },
    [],
  );

  /** PDF chỉ gồm các trang hướng dẫn A4 vẽ trực tiếp dạng vector (không qua HTML/ảnh). */
  const exportGuidePdf = useCallback(
    async (
      guide: GuideVectorPayload,
      fileBaseName: string,
      signal?: AbortSignal,
    ) => {
      setExporting(true);
      try {
        const fonts = await loadV2PdfFonts(signal);
        if (signal?.aborted) {
          throw new DOMException("Export aborted", "AbortError");
        }
        const pdf = new jsPDF({ unit: "mm", format: "a4" });
        registerV2PdfFonts(pdf, fonts);
        renderGuideVectorPdf(pdf, guide.units, {
          headerTitle: guide.headerTitle,
          pageLabel: guide.pageLabel,
          pageOffset: 0,
          reuseFirstPage: true,
        });
        pdf.save(`${fileBaseName}.pdf`);
      } finally {
        setExporting(false);
      }
    },
    [],
  );

  return { exporting, exportPng, exportPdf, exportGuidePdf };
}
