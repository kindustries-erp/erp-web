import type { jsPDF } from "jspdf";
import {
  loadV2PdfFonts,
  registerV2PdfFonts,
  V2_PDF_FONT,
} from "@/v2/shared/utils/v2PdfFonts";
import { SpreadsheetBorderLineStyle } from "../../domain/enums/spreadsheet.enum";
import { layoutPdfPages, type PdfCell } from "./pdfLayout";
import { createTextMeasure, pdfColor } from "./pdfText";
import type { SheetView } from "./sheetView";

export enum PdfOrientation {
  LANDSCAPE = "landscape",
  PORTRAIT = "portrait",
}

export interface SheetPdfOptions {
  title: string;
  views: SheetView[];
  orientation: PdfOrientation;
  /** Dòng nhỏ dưới tên file, ví dụ "Sheet Đối soát. In lúc 08:00 01/01/2027". */
  subtitle: (sheet: string) => string;
  pageLabel: (page: number, total: number) => string;
  /** 0–100. */
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

const A4 = { short: 595.28, long: 841.89 };
const MARGIN = 28;
const HEAD = 30;
const FOOT = 16;
const INK: [number, number, number] = [17, 24, 39];
const GRID: [number, number, number] = [203, 213, 225];
/** Vẽ liền tối đa chừng này rồi nhường lượt để trang còn bấm được. */
const SLICE_MS = 24;

const breathe = () => new Promise<void>((done) => setTimeout(done, 0));

function drawCell(pdf: jsPDF, cell: PdfCell) {
  const x = MARGIN + cell.x;
  const y = MARGIN + HEAD + cell.y;
  const { style, width, height } = cell;
  const bg = pdfColor(style?.bg);
  if (bg) pdf.setFillColor(...bg);
  pdf.rect(x, y, width, height, bg ? "FD" : "S");
  if (!cell.lines.some((l) => l.text)) return;

  pdf.setFont(V2_PDF_FONT, style?.bold ? "bold" : "normal");
  pdf.setFontSize(cell.fontSize);
  pdf.setTextColor(...(pdfColor(style?.color) ?? INK));
  for (const line of cell.lines) {
    if (!line.text) continue;
    const at = { x: MARGIN + line.x, y: MARGIN + HEAD + line.y };
    pdf.text(line.text, at.x, at.y);
    if (style?.underline) pdf.line(at.x, at.y + 1, at.x + line.width, at.y + 1);
    if (style?.strike) {
      const middle = at.y - cell.fontSize * 0.3;
      pdf.line(at.x, middle, at.x + line.width, middle);
    }
  }
}

/** Viền người dùng kẻ: vẽ sau cùng để ô bên cạnh không đè lên. */
function drawBorders(pdf: jsPDF, cell: PdfCell) {
  const border = cell.style?.border;
  if (!border) return;
  const x = MARGIN + cell.x;
  const y = MARGIN + HEAD + cell.y;
  const right = x + cell.width;
  const bottom = y + cell.height;
  const edges = [
    [border.top, x, y, right, y],
    [border.right, right, y, right, bottom],
    [border.bottom, x, bottom, right, bottom],
    [border.left, x, y, x, bottom],
  ] as const;
  for (const [edge, x1, y1, x2, y2] of edges) {
    if (!edge) continue;
    pdf.setDrawColor(...(pdfColor(edge.color) ?? INK));
    pdf.setLineWidth(
      edge.style === SpreadsheetBorderLineStyle.MEDIUM ? 1.2 : 0.6,
    );
    pdf.line(x1, y1, x2, y2);
  }
}

/** Vẽ các sheet ra một file PDF A4; mỗi sheet bắt đầu ở trang mới. Hủy thì ném `AbortError`. */
export async function buildSheetsPdf(options: SheetPdfOptions): Promise<Blob> {
  const { views, signal, orientation } = options;
  const [{ jsPDF: Pdf }, fonts] = await Promise.all([
    import("jspdf"),
    loadV2PdfFonts(signal),
  ]);
  const pdf = new Pdf({
    orientation,
    unit: "pt",
    format: "a4",
    compress: true,
  });
  registerV2PdfFonts(pdf, fonts);
  const isWide = orientation === PdfOrientation.LANDSCAPE;
  const page = {
    width: isWide ? A4.long : A4.short,
    height: isWide ? A4.short : A4.long,
  };
  const area = {
    width: page.width - MARGIN * 2,
    height: page.height - MARGIN * 2 - HEAD - FOOT,
  };
  const measure = createTextMeasure((char, isBold) => {
    pdf.setFont(V2_PDF_FONT, isBold ? "bold" : "normal");
    return pdf.getStringUnitWidth(char);
  });

  const weight = views.map((v) => v.rowCount);
  const all = weight.reduce((s, n) => s + n, 0) || 1;
  const names: string[] = [];
  let before = 0;
  let since = performance.now();
  for (const [index, view] of views.entries()) {
    for (const sheetPage of layoutPdfPages(view, area, measure)) {
      if (signal?.aborted)
        throw new DOMException("Export aborted", "AbortError");
      if (names.length) pdf.addPage();
      names.push(view.name);
      pdf.setDrawColor(...GRID);
      pdf.setLineWidth(0.4);
      sheetPage.cells.forEach((cell) => drawCell(pdf, cell));
      sheetPage.cells.forEach((cell) => drawBorders(pdf, cell));
      if (performance.now() - since > SLICE_MS) {
        const share = (sheetPage.done / sheetPage.total) * weight[index];
        options.onProgress?.(Math.round(((before + share) / all) * 100));
        await breathe();
        since = performance.now();
      }
    }
    before += weight[index];
  }

  names.forEach((name, i) => {
    pdf.setPage(i + 1);
    pdf.setTextColor(...INK);
    pdf.setFont(V2_PDF_FONT, "bold");
    pdf.setFontSize(11);
    pdf.text(options.title, MARGIN, MARGIN + 9);
    pdf.setFont(V2_PDF_FONT, "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text(options.subtitle(name), MARGIN, MARGIN + 20);
    const label = options.pageLabel(i + 1, names.length);
    pdf.text(
      label,
      page.width - MARGIN - measure(label, false) * 7,
      page.height - MARGIN,
    );
  });
  return pdf.output("blob");
}
