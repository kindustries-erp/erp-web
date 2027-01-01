import type * as React from "react";
import {
  SpreadsheetBorderLineStyle,
  type CellBorderEdge,
  type EvaluatedCell,
} from "../../../model";
import { SPREADSHEET_RANGE_TINT } from "../../../utils/spreadsheetTone";

function borderCss(edge?: CellBorderEdge): string | undefined {
  if (!edge) return undefined;
  return `${edge.style === SpreadsheetBorderLineStyle.MEDIUM ? "2px" : "1px"} solid ${edge.color || "var(--foreground)"}`;
}

export interface CellStyleInput {
  width: number;
  evalCell?: EvaluatedCell;
  isSelected: boolean;
  rangeShadow?: string;
  highlightColor?: string;
  /** Cột đang cố định: `left` (px) của vị trí sticky. */
  stickyLeft?: number;
}

/** Style inline của một ô lưới: kích thước, chữ (đậm, nghiêng, gạch chân/ngang), màu, viền, vùng chọn, sticky. */
export function buildGridCellStyle({
  width,
  evalCell,
  isSelected,
  rangeShadow,
  highlightColor,
  stickyLeft,
}: CellStyleInput): React.CSSProperties {
  const style = evalCell?.style;
  const decoration = [
    style?.underline && "underline",
    style?.strike && "line-through",
  ].filter(Boolean);
  return {
    width,
    minWidth: width,
    maxWidth: width,
    paddingLeft: style?.indent ? 6 + style.indent * 16 : undefined,
    fontWeight: style?.bold ? 700 : undefined,
    fontStyle: style?.italic ? "italic" : undefined,
    textDecorationLine: decoration.length ? decoration.join(" ") : undefined,
    fontSize: style?.fontSize ? `${style.fontSize}px` : undefined,
    color: evalCell?.error ? "#dc2626" : style?.color,
    backgroundColor: style?.bg,
    backgroundImage: isSelected ? SPREADSHEET_RANGE_TINT : undefined,
    boxShadow: rangeShadow,
    borderTop: borderCss(style?.border?.top),
    borderRight: borderCss(style?.border?.right),
    borderBottom: borderCss(style?.border?.bottom),
    borderLeft: borderCss(style?.border?.left),
    outline: highlightColor ? `2px dashed ${highlightColor}` : undefined,
    outlineOffset: highlightColor ? "-2px" : undefined,
    ...(stickyLeft !== undefined
      ? { position: "sticky", left: stickyLeft, zIndex: 5 }
      : {}),
  };
}
