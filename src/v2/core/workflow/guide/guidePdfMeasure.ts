import type { jsPDF } from "jspdf";
import { GUIDE_PAGE_MM } from "./guideLayout";
import { V2_PDF_FONT } from "@/v2/shared/utils/v2PdfFonts";
import type { GuideUnit } from "./guideTypes";
import { packGuideUnits } from "./packGuideUnits";

export const PT_TO_MM = 0.352778;
export const LINE_RATIO = 1.45;

export const PDF_LAYOUT = {
  marginX: 12.7,
  marginTop: 11.6,
  marginBottom: 9.5,
  headerHeight: 7.9,
  footerHeight: 6.9,
  contentGapTop: 3.2,
  contentWidth: GUIDE_PAGE_MM.width - 12.7 * 2,
} as const;

export const PDF_CONTENT_TOP =
  PDF_LAYOUT.marginTop + PDF_LAYOUT.headerHeight + PDF_LAYOUT.contentGapTop;

export const PDF_CONTENT_HEIGHT =
  GUIDE_PAGE_MM.height -
  PDF_CONTENT_TOP -
  PDF_LAYOUT.marginBottom -
  PDF_LAYOUT.footerHeight;

export interface MeasuredGuideUnit {
  unit: GuideUnit;
  height: number;
  primaryLines: string[];
  secondaryLines: string[];
  badgeWidth: number;
}

export const lineHeightMm = (fontSizePt: number, ratio = LINE_RATIO): number =>
  fontSizePt * PT_TO_MM * ratio;

export function wrapLines(
  pdf: Pick<jsPDF, "setFont" | "setFontSize" | "splitTextToSize">,
  text: string,
  fontSizePt: number,
  style: "normal" | "bold",
  maxWidthMm: number,
): string[] {
  if (!text) return [];
  pdf.setFont(V2_PDF_FONT, style);
  pdf.setFontSize(fontSizePt);
  return pdf.splitTextToSize(text, maxWidthMm) as string[];
}

function measureUnit(
  pdf: Pick<
    jsPDF,
    "setFont" | "setFontSize" | "splitTextToSize" | "getTextWidth"
  >,
  unit: GuideUnit,
): MeasuredGuideUnit {
  const { content } = unit;
  switch (content.kind) {
    case "docTitle": {
      const titleLines = wrapLines(
        pdf,
        content.title,
        18,
        "bold",
        PDF_LAYOUT.contentWidth,
      );
      const subLines = wrapLines(
        pdf,
        content.subtitle,
        10.5,
        "normal",
        PDF_LAYOUT.contentWidth,
      );
      const height =
        titleLines.length * lineHeightMm(18, 1.25) +
        (subLines.length
          ? 1.6 + subLines.length * lineHeightMm(10.5, 1.4)
          : 0) +
        5.8;
      return {
        unit,
        height,
        primaryLines: titleLines,
        secondaryLines: subLines,
        badgeWidth: 0,
      };
    }
    case "tocTitle": {
      const lines = wrapLines(
        pdf,
        content.text,
        13,
        "bold",
        PDF_LAYOUT.contentWidth,
      );
      return {
        unit,
        height: 2.6 + lines.length * lineHeightMm(13, 1.3) + 2.1,
        primaryLines: lines,
        secondaryLines: [],
        badgeWidth: 0,
      };
    }
    case "tocEntry": {
      const isL1 = content.level === 1;
      const fontSize = isL1 ? 9.8 : 9;
      const indent = isL1 ? 0 : 5.8;
      const numCol = 8.5;
      const pageCol = 10;
      const maxW = PDF_LAYOUT.contentWidth - indent - numCol - pageCol - 3;
      const lines = wrapLines(
        pdf,
        content.text,
        fontSize,
        isL1 ? "bold" : "normal",
        maxW,
      );
      const height =
        (isL1 ? 1.1 : 0) +
        lines.length * lineHeightMm(fontSize, 1.4) +
        (isL1 ? 1.1 : 0.8);
      return {
        unit,
        height,
        primaryLines: lines,
        secondaryLines: [],
        badgeWidth: 0,
      };
    }
    case "sectionTitle": {
      const lines = wrapLines(
        pdf,
        `${content.number}. ${content.text}`,
        13,
        "bold",
        PDF_LAYOUT.contentWidth,
      );
      return {
        unit,
        height: 4.2 + lines.length * lineHeightMm(13, 1.3) + 4.2,
        primaryLines: lines,
        secondaryLines: [],
        badgeWidth: 0,
      };
    }
    case "paragraph": {
      const lines = wrapLines(
        pdf,
        content.text,
        9.8,
        "normal",
        PDF_LAYOUT.contentWidth,
      );
      return {
        unit,
        height: lines.length * lineHeightMm(9.8, 1.55) + 2.4,
        primaryLines: lines,
        secondaryLines: [],
        badgeWidth: 0,
      };
    }
    case "example": {
      const boxWidth = PDF_LAYOUT.contentWidth - 11;
      const lines = wrapLines(
        pdf,
        `${content.label}: ${content.text}`,
        9,
        "normal",
        boxWidth - 5.5,
      );
      return {
        unit,
        height: lines.length * lineHeightMm(9, 1.45) + 3.2 + 2.4,
        primaryLines: lines,
        secondaryLines: [],
        badgeWidth: 0,
      };
    }
    case "numbered": {
      const isL3 = content.level === 3;
      const fontSize = isL3 ? 9.3 : 9.8;
      const padLeft = isL3 ? 9 : 0;
      const numWidth = isL3 ? 10.6 : 9;
      let badgeWidth = 0;
      if (content.badge) {
        pdf.setFont(V2_PDF_FONT, "bold");
        pdf.setFontSize(8.2);
        badgeWidth = Math.max(7, pdf.getTextWidth(content.badge) + 3.2) + 2.1;
      }
      const textWidth =
        PDF_LAYOUT.contentWidth - padLeft - numWidth - 2.1 - badgeWidth;
      const titleLines = content.title
        ? wrapLines(pdf, content.title, fontSize, "bold", textWidth)
        : [];
      const bodyLines = content.text
        ? wrapLines(pdf, content.text, fontSize, "normal", textWidth)
        : [];
      const textHeight =
        titleLines.length * lineHeightMm(fontSize, 1.4) +
        (titleLines.length && bodyLines.length ? 0.5 : 0) +
        bodyLines.length * lineHeightMm(fontSize, 1.45);
      const minBadgeH = content.badge ? 5.3 : 0;
      const height = Math.max(textHeight, minBadgeH) + (isL3 ? 1.4 : 2.1);
      return {
        unit,
        height,
        primaryLines: titleLines,
        secondaryLines: bodyLines,
        badgeWidth,
      };
    }
  }
}

export interface PaginatedGuide {
  measured: MeasuredGuideUnit[];
  pages: number[][];
  pageByUnitId: Map<string, number>;
}

export function paginateGuideForPdf(
  pdf: Pick<
    jsPDF,
    "setFont" | "setFontSize" | "splitTextToSize" | "getTextWidth"
  >,
  units: GuideUnit[],
): PaginatedGuide {
  const measured = units.map((unit) => measureUnit(pdf, unit));
  const pages = packGuideUnits(
    measured.map((item) => item.height),
    units.map((unit) => unit.keepWithNext),
    PDF_CONTENT_HEIGHT,
  );
  const pageByUnitId = new Map<string, number>();
  pages.forEach((indexes, pageIndex) => {
    indexes.forEach((unitIndex) => {
      pageByUnitId.set(units[unitIndex].id, pageIndex + 1);
    });
  });
  return { measured, pages, pageByUnitId };
}
