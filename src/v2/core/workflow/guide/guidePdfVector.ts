import type { jsPDF } from "jspdf";
import { GUIDE_PAGE_MM } from "./guideLayout";
import { GUIDE_PDF_FONT } from "./guidePdfFonts";
import {
  lineHeightMm,
  paginateGuideForPdf,
  PDF_CONTENT_TOP,
  PDF_LAYOUT,
  type MeasuredGuideUnit,
} from "./guidePdfMeasure";
import type { GuideUnit } from "./guideTypes";

const COLORS = {
  text: "#1f2937",
  muted: "#64748b",
  accent: "#334155",
  line: "#cbd5e1",
  badge: "#0f172a",
  exampleBg: "#f1f5f9",
  white: "#ffffff",
} as const;

export interface GuideVectorPdfOptions {
  headerTitle: string;
  pageLabel: string;
  /** Số trang có sẵn trước khi vẽ hướng dẫn (vd: 1 nếu đã có trang sơ đồ A3 ở đầu). */
  pageOffset?: number;
  /** Tái sử dụng trang đầu tiên có sẵn thay vì gọi addPage() cho trang hướng dẫn 1. */
  reuseFirstPage?: boolean;
}

function drawChrome(
  pdf: jsPDF,
  headerTitle: string,
  pageLabel: string,
  pageNumber: number,
  totalPages: number,
): void {
  const { marginX, marginTop, marginBottom, headerHeight, footerHeight } =
    PDF_LAYOUT;
  const rightX = GUIDE_PAGE_MM.width - marginX;

  pdf.setFont(GUIDE_PDF_FONT, "normal");
  pdf.setFontSize(8.2);
  pdf.setTextColor(COLORS.muted);
  pdf.text(headerTitle, marginX, marginTop, { baseline: "top" });
  pdf.setDrawColor(COLORS.line);
  pdf.setLineWidth(0.25);
  pdf.line(marginX, marginTop + headerHeight, rightX, marginTop + headerHeight);

  const footerTop = GUIDE_PAGE_MM.height - marginBottom - footerHeight;
  pdf.line(marginX, footerTop, rightX, footerTop);
  pdf.text(
    `${pageLabel} ${pageNumber}/${totalPages}`,
    rightX,
    footerTop + 1.6,
    {
      align: "right",
      baseline: "top",
    },
  );
}

function drawUnit(
  pdf: jsPDF,
  item: MeasuredGuideUnit,
  y: number,
  pageByUnitId: Map<string, number>,
  pageOffset: number,
): void {
  const { content } = item.unit;
  const { marginX, contentWidth } = PDF_LAYOUT;

  switch (content.kind) {
    case "docTitle": {
      pdf.setFont(GUIDE_PDF_FONT, "bold");
      pdf.setFontSize(18);
      pdf.setTextColor(COLORS.text);
      pdf.text(item.primaryLines, marginX, y, {
        baseline: "top",
        lineHeightFactor: 1.25,
      });
      const subY = y + item.primaryLines.length * lineHeightMm(18, 1.25) + 1.6;
      if (item.secondaryLines.length > 0) {
        pdf.setFont(GUIDE_PDF_FONT, "normal");
        pdf.setFontSize(10.5);
        pdf.setTextColor(COLORS.muted);
        pdf.text(item.secondaryLines, marginX, subY, {
          baseline: "top",
          lineHeightFactor: 1.4,
        });
      }
      pdf.setDrawColor(COLORS.accent);
      pdf.setLineWidth(0.5);
      pdf.line(
        marginX,
        y + item.height - 1.6,
        marginX + contentWidth,
        y + item.height - 1.6,
      );
      return;
    }
    case "tocTitle": {
      pdf.setFont(GUIDE_PDF_FONT, "bold");
      pdf.setFontSize(13);
      pdf.setTextColor(COLORS.accent);
      pdf.text(item.primaryLines, marginX, y + 2.6, {
        baseline: "top",
        lineHeightFactor: 1.3,
      });
      return;
    }
    case "tocEntry": {
      const isL1 = content.level === 1;
      const fontSize = isL1 ? 9.8 : 9;
      const topY = y + (isL1 ? 1.1 : 0);
      const leftX = marginX + (isL1 ? 0 : 5.8);
      const rightX = marginX + contentWidth;
      pdf.setFont(GUIDE_PDF_FONT, isL1 ? "bold" : "normal");
      pdf.setFontSize(fontSize);
      pdf.setTextColor(COLORS.text);
      pdf.text(content.number, leftX, topY, { baseline: "top" });
      pdf.text(item.primaryLines, leftX + 9.5, topY, {
        baseline: "top",
        lineHeightFactor: 1.4,
      });
      const guidePage = pageByUnitId.get(content.targetId);
      if (guidePage) {
        pdf.setFont(GUIDE_PDF_FONT, "normal");
        pdf.setTextColor(COLORS.muted);
        pdf.text(String(guidePage), rightX, topY, {
          align: "right",
          baseline: "top",
        });
        pdf.link(leftX, topY, rightX - leftX, item.height, {
          pageNumber: pageOffset + guidePage,
        });
      }
      return;
    }
    case "sectionTitle": {
      pdf.setFont(GUIDE_PDF_FONT, "bold");
      pdf.setFontSize(13);
      pdf.setTextColor(COLORS.accent);
      pdf.text(item.primaryLines, marginX, y + 4.2, {
        baseline: "top",
        lineHeightFactor: 1.3,
      });
      pdf.setDrawColor(COLORS.line);
      pdf.setLineWidth(0.25);
      pdf.line(
        marginX,
        y + item.height - 2.1,
        marginX + contentWidth,
        y + item.height - 2.1,
      );
      return;
    }
    case "paragraph": {
      pdf.setFont(GUIDE_PDF_FONT, "normal");
      pdf.setFontSize(9.8);
      pdf.setTextColor(COLORS.text);
      pdf.text(item.primaryLines, marginX, y, {
        baseline: "top",
        lineHeightFactor: 1.55,
      });
      return;
    }
    case "example": {
      const boxX = marginX + 11;
      const boxW = contentWidth - 11;
      const boxH = item.height - 2.4;
      pdf.setFillColor(COLORS.exampleBg);
      pdf.roundedRect(boxX, y, boxW, boxH, 1, 1, "F");
      pdf.setFillColor(COLORS.accent);
      pdf.rect(boxX, y, 0.8, boxH, "F");
      pdf.setFont(GUIDE_PDF_FONT, "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(COLORS.text);
      pdf.text(item.primaryLines, boxX + 2.8, y + 1.6, {
        baseline: "top",
        lineHeightFactor: 1.45,
      });
      return;
    }
    case "numbered": {
      const isL3 = content.level === 3;
      const fontSize = isL3 ? 9.3 : 9.8;
      const leftX = marginX + (isL3 ? 9 : 0);
      const numWidth = isL3 ? 10.6 : 9;
      pdf.setFont(GUIDE_PDF_FONT, "bold");
      pdf.setFontSize(fontSize);
      pdf.setTextColor(COLORS.accent);
      pdf.text(content.number, leftX, y, { baseline: "top" });

      if (content.badge) {
        const pillW = Math.max(7, item.badgeWidth - 2.1);
        const pillX = leftX + numWidth + 1;
        pdf.setFillColor(COLORS.badge);
        pdf.roundedRect(pillX, y - 0.3, pillW, 5.2, 2.5, 2.5, "F");
        pdf.setFont(GUIDE_PDF_FONT, "bold");
        pdf.setFontSize(8.2);
        pdf.setTextColor(COLORS.white);
        pdf.text(content.badge, pillX + pillW / 2, y + 0.6, {
          align: "center",
          baseline: "top",
        });
      }

      const textX = leftX + numWidth + 2.1 + item.badgeWidth;
      let cursorY = y;
      if (item.primaryLines.length > 0) {
        pdf.setFont(GUIDE_PDF_FONT, "bold");
        pdf.setFontSize(fontSize);
        pdf.setTextColor(COLORS.text);
        pdf.text(item.primaryLines, textX, cursorY, {
          baseline: "top",
          lineHeightFactor: 1.4,
        });
        cursorY += item.primaryLines.length * lineHeightMm(fontSize, 1.4) + 0.5;
      }
      if (item.secondaryLines.length > 0) {
        pdf.setFont(GUIDE_PDF_FONT, "normal");
        pdf.setFontSize(fontSize);
        pdf.setTextColor(item.primaryLines.length ? COLORS.muted : COLORS.text);
        pdf.text(item.secondaryLines, textX, cursorY, {
          baseline: "top",
          lineHeightFactor: 1.45,
        });
      }
    }
  }
}

/** Vẽ trực tiếp tài liệu hướng dẫn dạng vector A4 vào jsPDF (không qua HTML/html-to-image). */
export function renderGuideVectorPdf(
  pdf: jsPDF,
  units: GuideUnit[],
  {
    headerTitle,
    pageLabel,
    pageOffset = 0,
    reuseFirstPage = false,
  }: GuideVectorPdfOptions,
): number {
  const { measured, pages, pageByUnitId } = paginateGuideForPdf(pdf, units);
  pages.forEach((indexes, pageIndex) => {
    if (pageIndex > 0 || !reuseFirstPage) {
      pdf.addPage("a4", "portrait");
    }
    drawChrome(pdf, headerTitle, pageLabel, pageIndex + 1, pages.length);
    let y = PDF_CONTENT_TOP;
    indexes.forEach((unitIndex) => {
      const item = measured[unitIndex];
      drawUnit(pdf, item, y, pageByUnitId, pageOffset);
      y += item.height;
    });
  });
  return pages.length;
}
