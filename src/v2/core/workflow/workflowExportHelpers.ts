import { toPng } from "html-to-image";
import type { jsPDF } from "jspdf";

import type { GuideUnit } from "./guide/guideTypes";

const A3_MM = { short: 297, long: 420 } as const;
const PAGE_MARGIN_MM = 10;
export const PNG_PIXEL_RATIO = 2;
export const PDF_CANVAS_PIXEL_RATIO = 1.5;
const EXPORT_PADDING_PX = 24;
const EXPORT_BACKGROUND = "#ffffff";

export interface WorkflowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GuideVectorPayload {
  units: GuideUnit[];
  headerTitle: string;
  pageLabel: string;
}

/** Các lớp điều khiển của React Flow không đưa vào ảnh/PDF. */
const EXCLUDED_CLASSES = [
  "react-flow__minimap",
  "react-flow__controls",
  "react-flow__panel",
];

/** Tạo tên file chuẩn YYYYMMDD cho sơ đồ/tài liệu workflow. */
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

/** Kích hoạt tải xuống trình duyệt từ Data URL. */
export function triggerDownload(href: string, fileName: string): void {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = fileName;
  anchor.click();
}

/**
 * Chụp toàn bộ sơ đồ: lấy `.react-flow__viewport` và ép kích thước + transform
 * theo khung bao. Bật `skipFonts` để không quét lại toàn bộ CSS font của app.
 */
export async function captureGraph(
  container: HTMLElement,
  bounds: WorkflowBounds,
  pixelRatio: number,
): Promise<string> {
  const viewport = container.querySelector<HTMLElement>(
    ".react-flow__viewport",
  );
  const target = viewport ?? container;
  return toPng(target, {
    filter: shouldIncludeNode,
    pixelRatio,
    skipFonts: true,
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
