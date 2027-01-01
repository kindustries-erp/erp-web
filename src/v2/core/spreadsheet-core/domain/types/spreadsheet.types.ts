import {
  SpreadsheetBorderLineStyle,
  SpreadsheetCellAlign,
  SpreadsheetCellFormat,
  SpreadsheetCellVerticalAlign,
  type FormulaErrorCode,
} from "../enums/spreadsheet.enum";

import type { SpreadsheetPivot } from "./pivot.types";

/** Giữ tên cũ cho tương thích; giá trị là enum `SpreadsheetCellFormat`. */
export type CellFormatType = SpreadsheetCellFormat;

export interface CellBorderEdge {
  style: SpreadsheetBorderLineStyle;
  color?: string;
}

export interface CellBorderStyle {
  top?: CellBorderEdge;
  right?: CellBorderEdge;
  bottom?: CellBorderEdge;
  left?: CellBorderEdge;
}

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  fontSize?: number;
  color?: string;
  bg?: string;
  align?: SpreadsheetCellAlign;
  verticalAlign?: SpreadsheetCellVerticalAlign;
  wrap?: boolean;
  /** Số nấc thụt lề (nhãn pivot kiểu Gọn). */
  indent?: number;
  strike?: boolean;
  format?: CellFormatType;
  decimalPlaces?: number;
  border?: CellBorderStyle;
}

export interface CellRawData {
  raw: string;
  style?: CellStyle;
  /** Ghi chú text thuần của ô (tối đa 1000 ký tự, như API). */
  note?: string;
}

/** Vùng gộp ô: ô trên-trái (0-based) và số dòng/cột phủ (≥ 1). */
export interface SpreadsheetMerge {
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
}

export interface SpreadsheetSheet {
  id: string;
  name: string;
  rowCount: number;
  colCount: number;
  colWidths?: Record<string, number>;
  rowHeights?: Record<string, number>;
  freezeRow?: number;
  /** Số cột cố định bên trái (0 = không cố định). */
  freezeCol?: number;
  filterRow?: number | null;
  /** Dòng cuối của vùng lọc (0-based, inclusive); null = lọc đến hết bảng. */
  filterRowEnd?: number | null;
  /** Phạm vi cột bật lọc [minCol, maxCol] (0-based, inclusive); null = toàn bộ cột. */
  filterColRange?: [number, number] | null;
  columnFilters?: Record<string, string[]>;
  /** Dòng/cột ẩn tay (0-based), khác với dòng bị lọc. */
  hiddenRows?: number[];
  hiddenCols?: number[];
  merges?: SpreadsheetMerge[];
  /** Có trường này thì sheet là pivot: `cells` do engine dựng, chỉ xem. */
  pivot?: SpreadsheetPivot;
  cells: Record<string, CellRawData>;
}

export interface SpreadsheetWorkbook {
  id?: string;
  title: string;
  description?: string | null;
  activeSheetId: string;
  sheets: SpreadsheetSheet[];
}

export interface CellCoord {
  row: number; // 0-based
  col: number; // 0-based
}

export interface SelectionRange {
  start: CellCoord;
  end: CellCoord;
}

export type CellScalarValue = number | string | boolean | null;

export interface EvaluatedCell {
  raw: string;
  value: CellScalarValue;
  display: string;
  error?: FormulaErrorCode;
  isFormula: boolean;
  style?: CellStyle;
}
