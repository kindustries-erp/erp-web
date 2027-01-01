import type { LucideIcon } from "lucide-react";
import {
  ArrowDownZA,
  ArrowUpAZ,
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  ClipboardPaste,
  ClipboardType,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  Filter,
  RemoveFormatting,
  Scissors,
  StickyNote,
  Table2,
  TableProperties,
  TableCellsMerge,
  TableCellsSplit,
  Trash2,
} from "lucide-react";
import {
  SpreadsheetContextAction as Action,
  SpreadsheetContextTarget as Target,
} from "../../../model";

export interface SpreadsheetContextItemDef {
  fallback: string;
  icon: LucideIcon;
  shortcut?: string;
  destructive?: boolean;
}

/** Nhãn mặc định (VI), icon và phím tắt hiển thị của từng mục. */
export const CONTEXT_ITEM_DEFS: Record<Action, SpreadsheetContextItemDef> = {
  [Action.CUT]: { fallback: "Cắt", icon: Scissors, shortcut: "Ctrl+X" },
  [Action.COPY]: { fallback: "Sao chép", icon: Copy, shortcut: "Ctrl+C" },
  [Action.PASTE]: { fallback: "Dán", icon: ClipboardPaste, shortcut: "Ctrl+V" },
  [Action.PASTE_VALUES]: {
    fallback: "Dán giá trị",
    icon: ClipboardType,
    shortcut: "Ctrl+Shift+V",
  },
  [Action.INSERT_ROW_ABOVE]: {
    fallback: "Chèn dòng phía trên",
    icon: BetweenHorizontalStart,
    shortcut: "Ctrl+Shift++",
  },
  [Action.INSERT_ROW_BELOW]: {
    fallback: "Chèn dòng phía dưới",
    icon: BetweenHorizontalEnd,
  },
  [Action.INSERT_COL_LEFT]: {
    fallback: "Chèn cột bên trái",
    icon: BetweenVerticalStart,
    shortcut: "Ctrl+Shift++",
  },
  [Action.INSERT_COL_RIGHT]: {
    fallback: "Chèn cột bên phải",
    icon: BetweenVerticalEnd,
  },
  [Action.DELETE_ROWS]: {
    fallback: "Xóa dòng",
    icon: Trash2,
    shortcut: "Ctrl+-",
    destructive: true,
  },
  [Action.DELETE_COLS]: {
    fallback: "Xóa cột",
    icon: Trash2,
    shortcut: "Ctrl+-",
    destructive: true,
  },
  [Action.CLEAR_CONTENTS]: {
    fallback: "Xóa nội dung",
    icon: Eraser,
    shortcut: "Del",
  },
  [Action.CLEAR_FORMAT]: { fallback: "Xóa định dạng", icon: RemoveFormatting },
  [Action.SORT_ASC]: { fallback: "Sắp xếp A → Z", icon: ArrowUpAZ },
  [Action.SORT_DESC]: { fallback: "Sắp xếp Z → A", icon: ArrowDownZA },
  [Action.FILTER_BY_VALUE]: { fallback: "Lọc theo giá trị ô", icon: Filter },
  [Action.HIDE_ROWS]: { fallback: "Ẩn dòng", icon: EyeOff, shortcut: "Ctrl+9" },
  [Action.UNHIDE_ROWS]: {
    fallback: "Hiện dòng",
    icon: Eye,
    shortcut: "Ctrl+Shift+9",
  },
  [Action.HIDE_COLS]: { fallback: "Ẩn cột", icon: EyeOff, shortcut: "Ctrl+0" },
  [Action.UNHIDE_COLS]: {
    fallback: "Hiện cột",
    icon: Eye,
    shortcut: "Ctrl+Shift+0",
  },
  [Action.MERGE_CELLS]: { fallback: "Gộp ô", icon: TableCellsMerge },
  [Action.UNMERGE_CELLS]: { fallback: "Hủy gộp ô", icon: TableCellsSplit },
  [Action.EDIT_NOTE]: {
    fallback: "Thêm/Sửa ghi chú",
    icon: StickyNote,
    shortcut: "Shift+F2",
  },
  [Action.DELETE_NOTE]: { fallback: "Xóa ghi chú", icon: Trash2 },
  [Action.CREATE_PIVOT]: { fallback: "Tạo Pivot từ bảng này", icon: Table2 },
  [Action.PIVOT_DRILL]: {
    fallback: "Xem các dòng gốc",
    icon: TableProperties,
  },
};

const CLIPBOARD = [Action.CUT, Action.COPY, Action.PASTE, Action.PASTE_VALUES];
const CLEAR = [Action.CLEAR_CONTENTS, Action.CLEAR_FORMAT];
const ROW_OPS = [
  Action.INSERT_ROW_ABOVE,
  Action.INSERT_ROW_BELOW,
  Action.DELETE_ROWS,
];
const COL_OPS = [
  Action.INSERT_COL_LEFT,
  Action.INSERT_COL_RIGHT,
  Action.DELETE_COLS,
];
const SORT = [Action.SORT_ASC, Action.SORT_DESC];

/** Các nhóm mục (ngăn bằng đường kẻ) theo nơi bấm chuột phải. */
export const CONTEXT_GROUPS: Record<Target, Action[][]> = {
  [Target.CELL]: [
    CLIPBOARD,
    [...ROW_OPS.slice(0, 2), ...COL_OPS.slice(0, 2)],
    [Action.DELETE_ROWS, Action.DELETE_COLS],
    CLEAR,
    [Action.MERGE_CELLS, Action.UNMERGE_CELLS],
    [Action.EDIT_NOTE, Action.DELETE_NOTE],
    [...SORT, Action.FILTER_BY_VALUE],
    [Action.CREATE_PIVOT],
  ],
  [Target.ROW_HEADER]: [
    CLIPBOARD,
    ROW_OPS,
    [Action.HIDE_ROWS, Action.UNHIDE_ROWS],
    CLEAR,
  ],
  [Target.COL_HEADER]: [
    CLIPBOARD,
    COL_OPS,
    [Action.HIDE_COLS, Action.UNHIDE_COLS],
    CLEAR,
    SORT,
    [Action.CREATE_PIVOT],
  ],
};

/** Sheet pivot chỉ xem: menu chỉ còn sao chép và xem dòng gốc. */
export const PIVOT_CONTEXT_GROUPS: Record<Target, Action[][]> = {
  [Target.CELL]: [[Action.COPY], [Action.PIVOT_DRILL]],
  [Target.ROW_HEADER]: [[Action.COPY]],
  [Target.COL_HEADER]: [[Action.COPY]],
};
