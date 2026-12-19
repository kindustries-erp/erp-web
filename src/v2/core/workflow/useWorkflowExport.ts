import { useCallback, useState } from "react";

import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

import { GUIDE_PAGE_MM } from "./guide/guideLayout";

const A3_MM = { short: 297, long: 420 } as const;
const PAGE_MARGIN_MM = 10;
const EXPORT_PIXEL_RATIO = 2;
const EXPORT_PADDING_PX = 24;
const EXPORT_BACKGROUND = "#ffffff";

export interface WorkflowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Các lớp điều khiển của React Flow không đưa vào ảnh/PDF. */
const EXCLUDED_CLASSES = [
  "react-flow__minimap",
  "react-flow__controls",
  "react-flow__panel",
];

export function buildWorkflowFileName(
  canvasId: string,
  date: Date,
  versionId?: string,
  prefix = "garage-workflow",
): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const version = versionId ? `-ban-${versionId}` : "";
  return `${prefix}-${canvasId}${version}-${yyyy}${mm}${dd}`;
}

/** Khung bao của các hình chữ nhật, cộng padding. */
export function unionBounds(
  rects: WorkflowBounds[],
  padding = EXPORT_PADDING_PX,
): WorkflowBounds {
  if (rects.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.width));
  const maxY = Math.max(...rects.map((r) => r.y + r.height));
  return {
    x: minX - padding,
    y: minY - padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
}

/** Chọn hướng trang A3 theo tỉ lệ ảnh, rồi co ảnh vừa trang giữ tỉ lệ. */
export function fitImageToPage(
  imageWidth: number,
  imageHeight: number,
  margin: number = PAGE_MARGIN_MM,
): {
  orientation: "landscape" | "portrait";
  pageWidth: number;
  pageHeight: number;
  width: number;
  height: number;
  x: number;
  y: number;
} {
  const landscape = imageWidth >= imageHeight;
  const pageWidth = landscape ? A3_MM.long : A3_MM.short;
  const pageHeight = landscape ? A3_MM.short : A3_MM.long;
  const scale = Math.min(
    (pageWidth - margin * 2) / imageWidth,
    (pageHeight - margin * 2) / imageHeight,
  );
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    orientation: landscape ? "landscape" : "portrait",
    pageWidth,
    pageHeight,
    width,
    height,
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
  };
}

function shouldIncludeNode(node: HTMLElement): boolean {
  if (!node.classList) return true;
  return !EXCLUDED_CLASSES.some((cls) => node.classList.contains(cls));
}

function triggerDownload(href: string, fileName: string) {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = fileName;
  anchor.click();
}

/**
 * Chụp toàn bộ sơ đồ: lấy `.react-flow__viewport` và ép kích thước + transform
 * theo khung bao, nên không phụ thuộc zoom/pan hiện tại của canvas.
 */
async function captureGraph(
  container: HTMLElement,
  bounds: WorkflowBounds,
): Promise<string> {
  const viewport = container.querySelector<HTMLElement>(
    ".react-flow__viewport",
  );
  const target = viewport ?? container;
  return toPng(target, {
    filter: shouldIncludeNode,
    pixelRatio: EXPORT_PIXEL_RATIO,
    backgroundColor: EXPORT_BACKGROUND,
    width: bounds.width,
    height: bounds.height,
    style: {
      transform: `translate(${-bounds.x}px, ${-bounds.y}px) scale(1)`,
      transformOrigin: "0 0",
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
    },
  });
}

/**
 * Chụp một trang hướng dẫn (phần tử A4 dựng sẵn) thành ảnh. Người dùng rời trang giữa chừng thì
 * phần tử đã bị gỡ và ảnh ra trắng, nên báo lỗi thay vì lưu file hỏng.
 */
export async function captureGuidePage(page: HTMLElement): Promise<string> {
  const image = await toPng(page, {
    pixelRatio: EXPORT_PIXEL_RATIO,
    backgroundColor: EXPORT_BACKGROUND,
  });
  if (!page.isConnected) throw new Error("Guide page was removed");
  return image;
}

/**
 * Đặt ảnh PNG vào trang PDF hiện tại, nén không mất chất lượng. Không truyền mức nén thì jsPDF
 * nhúng điểm ảnh thô và file nặng hơn 100 MB.
 */
export function addPngToPdf(
  pdf: Pick<jsPDF, "addImage">,
  dataUrl: string,
  box: WorkflowBounds,
): void {
  pdf.addImage(
    dataUrl,
    "PNG",
    box.x,
    box.y,
    box.width,
    box.height,
    undefined,
    "FAST",
  );
}

async function addGuidePages(pdf: jsPDF, pages: HTMLElement[]) {
  for (const page of pages) {
    const pageImage = await captureGuidePage(page);
    pdf.addPage("a4", "portrait");
    addPngToPdf(pdf, pageImage, { x: 0, y: 0, ...GUIDE_PAGE_MM });
  }
}

export function useWorkflowExport() {
  const [exporting, setExporting] = useState(false);

  const run = useCallback(
    async (
      container: HTMLElement,
      bounds: WorkflowBounds,
      fileBaseName: string,
      format: "png" | "pdf",
      guidePages: HTMLElement[] = [],
    ) => {
      setExporting(true);
      try {
        const dataUrl = await captureGraph(container, bounds);
        if (format === "png") {
          triggerDownload(dataUrl, `${fileBaseName}.png`);
          return;
        }
        const fitted = fitImageToPage(bounds.width, bounds.height);
        const pdf = new jsPDF({
          orientation: fitted.orientation,
          unit: "mm",
          format: "a3",
        });
        addPngToPdf(pdf, dataUrl, fitted);
        await addGuidePages(pdf, guidePages);
        pdf.save(`${fileBaseName}.pdf`);
      } finally {
        setExporting(false);
      }
    },
    [],
  );

  const exportPng = useCallback(
    (container: HTMLElement, bounds: WorkflowBounds, fileBaseName: string) =>
      run(container, bounds, fileBaseName, "png"),
    [run],
  );

  const exportPdf = useCallback(
    (
      container: HTMLElement,
      bounds: WorkflowBounds,
      fileBaseName: string,
      guidePages: HTMLElement[] = [],
    ) => run(container, bounds, fileBaseName, "pdf", guidePages),
    [run],
  );

  /** PDF chỉ gồm các trang hướng dẫn A4, không có sơ đồ. */
  const exportGuidePdf = useCallback(
    async (pages: HTMLElement[], fileBaseName: string) => {
      setExporting(true);
      try {
        const pdf = new jsPDF({ unit: "mm", format: "a4" });
        await addGuidePages(pdf, pages);
        // jsPDF luôn tạo sẵn một trang trắng ở đầu.
        pdf.deletePage(1);
        pdf.save(`${fileBaseName}.pdf`);
      } finally {
        setExporting(false);
      }
    },
    [],
  );

  return { exporting, exportPng, exportPdf, exportGuidePdf };
}
