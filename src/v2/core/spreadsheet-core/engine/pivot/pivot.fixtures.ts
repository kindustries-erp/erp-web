import {
  SpreadsheetPivotAggregate as Aggregate,
  SpreadsheetPivotDateGroup as DateGroup,
  SpreadsheetPivotShowAs as ShowAs,
  SpreadsheetPivotSort as Sort,
} from "../../domain/enums/pivot.enum";
import type {
  SpreadsheetPivot,
  SpreadsheetPivotLabels,
} from "../../domain/types/pivot.types";
import type { SpreadsheetSheet } from "../../domain/types/spreadsheet.types";
import { formatCellAddress } from "../cell-address";

/** Số liệu ví dụ cho test, không phải dữ liệu khách. */
export const LABELS: SpreadsheetPivotLabels = {
  blank: "(trống)",
  total: "Tổng cộng",
  subtotal: "Tổng",
  rowLabels: "Nhãn hàng",
  column: "Cột",
  aggregates: {
    [Aggregate.SUM]: "Tổng",
    [Aggregate.COUNT]: "Đếm",
    [Aggregate.COUNT_DISTINCT]: "Đếm không trùng",
    [Aggregate.AVERAGE]: "Trung bình",
    [Aggregate.MAX]: "Lớn nhất",
    [Aggregate.MIN]: "Nhỏ nhất",
  },
};

export const sheetOf = (
  id: string,
  rows: string[][],
  extra: Partial<SpreadsheetSheet> = {},
): SpreadsheetSheet => {
  const cells: SpreadsheetSheet["cells"] = {};
  rows.forEach((line, r) =>
    line.forEach((raw, c) => {
      if (raw !== "") cells[formatCellAddress(r, c)] = { raw };
    }),
  );
  return { id, name: id, rowCount: 60, colCount: 12, cells, ...extra };
};

export const ROWS = [
  ["Ngày", "Đối tượng", "Loại", "Hạng mục", "Số tiền"],
  ["03/09/2026", "Thợ sơn A", "Chi", "Gia công", "1200000"],
  ["04/10/2026", "Thợ sơn A", "Chi", "Gia công", "800000"],
  ["05/09/2026", "Phụ tùng B", "Chi", "Phụ tùng", "500000"],
  ["06/10/2026", "phụ tùng b", "Chi", "Dầu nhớt", "350000"],
  ["07/09/2026", "Khách C", "Thu", "Sửa chữa", "2000000"],
  ["", "Khách C", "Thu", "Sửa chữa", "100000"],
  ["09/01/2027", "", "Chi", "Phụ tùng", "70000"],
];

export const pivotOf = (
  patch: Partial<SpreadsheetPivot> = {},
): SpreadsheetPivot => ({
  sourceSheetId: "Data",
  range: { minRow: 0, maxRow: ROWS.length - 1, minCol: 0, maxCol: 4 },
  rows: [{ col: 1, title: "Đối tượng" }],
  cols: [{ col: 0, title: "Ngày", dateGroup: DateGroup.MONTH }],
  values: [{ col: 4, title: "Số tiền", aggregate: Aggregate.SUM }],
  filters: [],
  options: {
    showAs: ShowAs.VALUE,
    sort: Sort.LABEL_ASC,
    grandTotal: true,
    subtotal: true,
  },
  ...patch,
});

export const pivotSheet = (pivot = pivotOf()): SpreadsheetSheet =>
  sheetOf("Pivot", [], { pivot });

/** Phần tử cuối (thư viện TS của repo chưa có `Array.at`). */
export const lastOf = <T>(list: T[] | undefined): T | undefined =>
  list?.[list.length - 1];
