// Giá trị chuỗi trùng với dữ liệu JSON đã lưu và enum phía API (spreadsheet-core).

export enum SpreadsheetCellFormat {
  GENERAL = "general",
  NUMBER = "number",
  CURRENCY_VND = "currency_vnd",
  PERCENT = "percent",
  DATE = "date",
}

export enum SpreadsheetCellAlign {
  LEFT = "left",
  CENTER = "center",
  RIGHT = "right",
}

export enum SpreadsheetCellVerticalAlign {
  TOP = "top",
  MIDDLE = "middle",
  BOTTOM = "bottom",
}

export enum SpreadsheetBorderLineStyle {
  THIN = "thin",
  MEDIUM = "medium",
}

/** Nơi đang sửa ô: trong ô lưới hay trên thanh fx. */
export enum SpreadsheetEditingSource {
  CELL = "cell",
  BAR = "bar",
}

export enum FormulaErrorCode {
  DIV0 = "#DIV/0!",
  VALUE = "#VALUE!",
  NAME = "#NAME?",
  REF = "#REF!",
  CYCLE = "#CYCLE!",
  NA = "#N/A",
  ERROR = "#ERROR!",
}

/** Preset kẻ viền cho vùng chọn. */
export enum SpreadsheetBorderPreset {
  ALL = "all",
  OUTER = "outer",
  TOP = "top",
  BOTTOM = "bottom",
  LEFT = "left",
  RIGHT = "right",
  NONE = "none",
}

/** Thao tác chèn/xóa dòng, cột. */
export enum SpreadsheetStructureOp {
  INSERT_ROWS = "insert-rows",
  DELETE_ROWS = "delete-rows",
  INSERT_COLS = "insert-cols",
  DELETE_COLS = "delete-cols",
  /** Kéo thả: dời khối dòng/cột tới vị trí `to`. */
  MOVE_ROWS = "move-rows",
  MOVE_COLS = "move-cols",
}

/** Kiểu chuỗi khi kéo fill handle. */
export enum SpreadsheetFillSeriesKind {
  NUMBER = "number",
  DATE = "date",
  TEXT_NUMBER = "text-number",
  FORMULA = "formula",
  COPY = "copy",
}

/** Phạm vi tìm: giá trị hiển thị hay nội dung công thức. */
export enum SpreadsheetFindScope {
  VALUES = "values",
  FORMULAS = "formulas",
}

/** Phím tắt trên lưới khi không sửa ô (resolve bởi `spreadsheetKeymap.helper`). */
export enum SpreadsheetShortcut {
  SAVE = "save",
  UNDO = "undo",
  REDO = "redo",
  COPY = "copy",
  CUT = "cut",
  PASTE_VALUES = "paste-values",
  FILL_DOWN = "fill-down",
  FILL_RIGHT = "fill-right",
  BOLD = "bold",
  ITALIC = "italic",
  UNDERLINE = "underline",
  STRIKE = "strike",
  SELECT_ALL = "select-all",
  SELECT_COLUMN = "select-column",
  SELECT_ROW = "select-row",
  FIND = "find",
  REPLACE = "replace",
  GO_FIRST = "go-first",
  GO_LAST = "go-last",
  AUTO_SUM = "auto-sum",
  TOGGLE_FILTER = "toggle-filter",
  INSERT_TODAY = "insert-today",
  FORMAT_NUMBER = "format-number",
  FORMAT_DATE = "format-date",
  FORMAT_CURRENCY = "format-currency",
  FORMAT_PERCENT = "format-percent",
  HIDE_ROWS = "hide-rows",
  UNHIDE_ROWS = "unhide-rows",
  HIDE_COLS = "hide-cols",
  UNHIDE_COLS = "unhide-cols",
  DELETE_SELECTION = "delete-selection",
  INSERT_SELECTION = "insert-selection",
  EDIT_NOTE = "edit-note",
  PREV_SHEET = "prev-sheet",
  NEXT_SHEET = "next-sheet",
}

/** Chế độ cố định dòng/cột trong menu "Cố định". */
export enum SpreadsheetFreezeMode {
  NONE = "none",
  FIRST_ROW = "first-row",
  FIRST_COL = "first-col",
  /** Cố định các dòng phía trên và các cột bên trái ô hiện hành (như Excel). */
  AT_SELECTION = "at-selection",
}

/** Nhóm hàm trong trợ giúp công thức. */
export enum SpreadsheetFormulaCategory {
  MATH = "math",
  STATS = "stats",
  LOOKUP = "lookup",
  LOGIC = "logic",
  TEXT = "text",
  DATE = "date",
  FINANCE = "finance",
}

/**
 * Chế độ bàn phím khi đang sửa ô (theo Excel). Ở cả hai chế độ, mũi tên trỏ ô khi con trỏ
 * đứng ở chỗ chèn được tham chiếu (sau `=`, `(`, `,`, toán tử, hoặc ngay sau tham chiếu vừa trỏ).
 * Ngoài chỗ đó: ENTER commit rồi di chuyển ô; EDIT di chuyển con trỏ chữ. F2 đổi qua lại.
 */
export enum SpreadsheetEditMode {
  ENTER = "enter",
  EDIT = "edit",
}

/** Nơi mở menu chuột phải trên lưới. */
export enum SpreadsheetContextTarget {
  CELL = "cell",
  ROW_HEADER = "row-header",
  COL_HEADER = "col-header",
}

/** Mục trong menu chuột phải của lưới. */
export enum SpreadsheetContextAction {
  CUT = "cut",
  COPY = "copy",
  PASTE = "paste",
  PASTE_VALUES = "paste-values",
  INSERT_ROW_ABOVE = "insert-row-above",
  INSERT_ROW_BELOW = "insert-row-below",
  INSERT_COL_LEFT = "insert-col-left",
  INSERT_COL_RIGHT = "insert-col-right",
  DELETE_ROWS = "delete-rows",
  DELETE_COLS = "delete-cols",
  CLEAR_CONTENTS = "clear-contents",
  CLEAR_FORMAT = "clear-format",
  SORT_ASC = "sort-asc",
  SORT_DESC = "sort-desc",
  FILTER_BY_VALUE = "filter-by-value",
  HIDE_ROWS = "hide-rows",
  UNHIDE_ROWS = "unhide-rows",
  HIDE_COLS = "hide-cols",
  UNHIDE_COLS = "unhide-cols",
  MERGE_CELLS = "merge-cells",
  UNMERGE_CELLS = "unmerge-cells",
  EDIT_NOTE = "edit-note",
  DELETE_NOTE = "delete-note",
  CREATE_PIVOT = "create-pivot",
  PIVOT_DRILL = "pivot-drill",
}
