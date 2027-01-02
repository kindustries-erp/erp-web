import { SPREADSHEET_TONE as TONE } from "@/v2/core/spreadsheet-core";
import { cn } from "@/v2/shared/utils/cn";
import type {
  SheetGridColumn,
  SheetGridZone,
} from "../../../domain/types/sheetGrid.types";
import { SHEET_TONE } from "../../sheetTone.styles";

const isNumeric = (column: SheetGridColumn) =>
  column.format === "money" ||
  column.format === "int" ||
  column.format === "percent";

export const sheetAlignClass = (column: SheetGridColumn) =>
  isNumeric(column) ? "text-right tabular-nums" : "text-left";

/** Số có dấu hiện như tiền thu (dương) hoặc tiền chi (âm). */
export const signedFlow = (value: unknown) =>
  typeof value !== "number" || value === 0
    ? undefined
    : value > 0
      ? ("in" as const)
      : ("out" as const);

/** Cùng màu với cột Loại ở trang Thu chi. */
export const SHEET_FLOW_CLASS = {
  in: "text-success",
  out: "text-destructive",
} as const;

const FILL = SHEET_TONE.fill;
const FILLED = "bg-[color-mix(in_srgb,var(--warn-fg)_32%,var(--surface))]";
const EDITED_ROW = "bg-[color-mix(in_srgb,var(--edited)_9%,var(--surface))]";
const EDITED_CELL = SHEET_TONE.changed;
/** Ô đang sửa giữ nền vàng của ô điền; danh sách và lịch mở ra dùng nền bảng, không dùng nền trang vì tối hơn. */
// Bộ màu Midnight ép nền và bo góc mọi ô chọn bằng !important nên phải nói riêng.
export const SHEET_EDITOR_FIELD = `h-7 rounded-none border-0 ${FILL} hover:bg-[color-mix(in_srgb,var(--warn-fg)_10%,var(--surface))] [.theme-midnight_&&]:!rounded-none [.theme-midnight_&&]:!bg-[color-mix(in_srgb,var(--warn-fg)_10%,var(--surface))]`;
export const SHEET_EDITOR_PANEL = "bg-[var(--surface)]";
const HIGHLIGHT = "bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface))]";
const CALC = "bg-[color-mix(in_srgb,var(--foreground)_4%,var(--surface))]";

export const sheetCellClass = (
  column: SheetGridColumn,
  state: {
    pinned: boolean;
    lastPinned: boolean;
    editable: boolean;
    filled: boolean;
    /** Ô đã sửa, và hàng có ô đã sửa. */
    changed: boolean;
    edited: boolean;
    highlighted: boolean;
    editing: boolean;
    active: boolean;
  },
) =>
  cn(
    "h-7 overflow-hidden border-b border-r border-border px-2 align-middle",
    sheetAlignClass(column),
    state.changed
      ? EDITED_CELL
      : state.filled
        ? FILLED
        : state.editable
          ? FILL
          : state.highlighted
            ? HIGHLIGHT
            : state.edited
              ? EDITED_ROW
              : column.tone === "calc" || column.tone === "total"
                ? CALC
                : "bg-[var(--surface)]",
    state.pinned ? "sticky z-[1]" : "relative",
    state.lastPinned && "border-r-2",
    state.active && "outline outline-2 -outline-offset-2 outline-primary",
    state.editing && "p-0",
  );

const HEAD = "bg-[color-mix(in_srgb,var(--foreground)_8%,var(--surface))]";
const FILL_HEAD = "bg-[color-mix(in_srgb,var(--warn-fg)_24%,var(--surface))]";
const ZONE: Record<SheetGridZone, string> = {
  info: cn(HEAD, "text-muted-foreground"),
  fill: "bg-[color-mix(in_srgb,var(--warn-fg)_40%,var(--surface))] text-foreground",
  calc: cn(HEAD, "text-muted-foreground"),
};
/** Dải tên khu vực trên cùng. */
export const sheetZoneClass = (zone: SheetGridZone, pinned: boolean) =>
  cn(
    "sticky top-0 h-7 border-b border-r border-border p-0 text-left text-xs font-semibold",
    ZONE[zone],
    pinned ? "z-[4]" : "z-[3]",
  );

export const sheetHeadClass = (
  column: SheetGridColumn,
  pinned: boolean,
  lastPinned: boolean,
) =>
  cn(
    "sticky h-7 overflow-hidden border-b border-r border-border px-2 font-semibold",
    column.tone === "fill" ? FILL_HEAD : HEAD,
    sheetAlignClass(column),
    pinned ? "z-[3]" : "z-[2]",
    lastPinned && "border-r-2",
  );

/** Chữ cột A, B, C và số dòng; cùng kiểu với lưới Bảng tính cá nhân. */
export const sheetRulerClass = (inSelection: boolean, edited = false) =>
  cn(
    "sticky h-7 select-none border-b border-r border-border p-0 text-center text-[11px] font-semibold",
    edited
      ? "bg-[color-mix(in_srgb,var(--edited)_78%,black)] text-white"
      : inSelection
        ? TONE.headerActive
        : "bg-muted text-muted-foreground",
  );
