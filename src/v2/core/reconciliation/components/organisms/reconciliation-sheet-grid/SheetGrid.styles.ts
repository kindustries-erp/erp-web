import { SPREADSHEET_TONE as TONE } from "@/v2/core/spreadsheet-core";
import { cn } from "@/v2/shared/utils/cn";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";

const isNumeric = (column: SheetGridColumn) =>
  column.format === "money" ||
  column.format === "int" ||
  column.format === "percent";

export const sheetAlignClass = (column: SheetGridColumn) =>
  isNumeric(column) ? "text-right tabular-nums" : "text-left";

/** Cùng màu với cột Loại ở trang Thu chi. */
export const SHEET_FLOW_CLASS = {
  in: "text-success",
  out: "text-destructive",
} as const;

/** Cột ghim nằm trên nội dung cuộn nên nền phải đặc: màu nhạt trộn với nền trang, không dùng màu trong suốt. */
const FILL = "bg-[color-mix(in_srgb,var(--warn-fg)_10%,var(--surface))]";
const FILLED = "bg-[color-mix(in_srgb,var(--warn-fg)_32%,var(--surface))]";
const HIGHLIGHT = "bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface))]";
const CALC = "bg-[color-mix(in_srgb,var(--foreground)_4%,var(--surface))]";

export const sheetCellClass = (
  column: SheetGridColumn,
  state: {
    pinned: boolean;
    lastPinned: boolean;
    editable: boolean;
    filled: boolean;
    highlighted: boolean;
    editing: boolean;
    active: boolean;
  },
) =>
  cn(
    "h-7 overflow-hidden border-b border-r border-border px-2 align-middle",
    sheetAlignClass(column),
    state.filled
      ? FILLED
      : state.editable
        ? FILL
        : state.highlighted
          ? HIGHLIGHT
          : column.tone === "calc" || column.tone === "total"
            ? CALC
            : "bg-[var(--surface)]",
    state.pinned ? "sticky z-[1]" : "relative",
    state.lastPinned && "border-r-2",
    state.active && "outline outline-2 -outline-offset-2 outline-primary",
    state.editing && "p-0",
  );

export const sheetHeadClass = (
  column: SheetGridColumn,
  pinned: boolean,
  lastPinned: boolean,
) =>
  cn(
    "sticky h-7 overflow-hidden border-b border-r border-border bg-[color-mix(in_srgb,var(--foreground)_8%,var(--surface))] px-2 font-semibold",
    sheetAlignClass(column),
    pinned ? "z-[3]" : "z-[2]",
    lastPinned && "border-r-2",
  );

/** Chữ cột A, B, C và số dòng; cùng kiểu với lưới Bảng tính cá nhân. */
export const sheetRulerClass = (inSelection: boolean) =>
  cn(
    "sticky h-7 select-none border-b border-r border-border p-0 text-center text-[11px] font-semibold",
    inSelection ? TONE.headerActive : "bg-muted text-muted-foreground",
  );
