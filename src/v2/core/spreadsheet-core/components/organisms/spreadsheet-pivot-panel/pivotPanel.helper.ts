import { arrayMove } from "@dnd-kit/sortable";
import {
  comparePivotKeys,
  isNumericColumn,
  newPivotField,
  pivotKeyOf,
  SPREADSHEET_PIVOT_MAX_COLS,
  SPREADSHEET_PIVOT_MAX_FILTERS,
  SPREADSHEET_PIVOT_MAX_ROWS,
  SPREADSHEET_PIVOT_MAX_VALUES,
  SpreadsheetPivotAggregate,
  SpreadsheetPivotZone as Zone,
  type PivotSource,
  type SpreadsheetPivot,
  type SpreadsheetPivotField,
  type SpreadsheetPivotFilterField,
  type SpreadsheetPivotValueField,
} from "../../../model";

export const PIVOT_ZONE_MAX: Record<Zone, number> = {
  [Zone.FILTERS]: SPREADSHEET_PIVOT_MAX_FILTERS,
  [Zone.ROWS]: SPREADSHEET_PIVOT_MAX_ROWS,
  [Zone.COLS]: SPREADSHEET_PIVOT_MAX_COLS,
  [Zone.VALUES]: SPREADSHEET_PIVOT_MAX_VALUES,
};

/** Trường ở bất kỳ ô nào của bảng cấu hình. */
export type PivotAnyField = SpreadsheetPivotField &
  Partial<
    Pick<SpreadsheetPivotFilterField, "excluded"> &
      Pick<SpreadsheetPivotValueField, "aggregate">
  >;
export type PivotPatch = Partial<SpreadsheetPivot>;

export const zoneFields = (config: SpreadsheetPivot, zone: Zone) =>
  config[zone] as PivotAnyField[];

const patchZone = (zone: Zone, fields: PivotAnyField[]) =>
  ({ [zone]: fields }) as PivotPatch;

/** Cột còn thêm được vào ô: Giá trị cho lặp (vừa Tổng vừa Đếm), các ô khác mỗi cột một lần. */
export const addableColumns = (
  config: SpreadsheetPivot,
  zone: Zone,
  source: PivotSource,
) =>
  source.columns.filter(
    (c) =>
      zone === Zone.VALUES ||
      !zoneFields(config, zone).some((f) => f.col === c.col),
  );

export function addField(
  config: SpreadsheetPivot,
  zone: Zone,
  col: number,
  source: PivotSource,
): PivotPatch {
  const column = source.columns.find((c) => c.col === col);
  if (!column) return {};
  const { title } = column;
  const field: PivotAnyField =
    zone === Zone.VALUES
      ? {
          col,
          title,
          aggregate: isNumericColumn(col, source.records)
            ? SpreadsheetPivotAggregate.SUM
            : SpreadsheetPivotAggregate.COUNT,
        }
      : {
          ...newPivotField(col, title, source.records),
          ...(zone === Zone.FILTERS ? { excluded: [] } : {}),
        };
  return patchZone(zone, [...zoneFields(config, zone), field]);
}

export const removeField = (
  config: SpreadsheetPivot,
  zone: Zone,
  index: number,
) =>
  patchZone(
    zone,
    zoneFields(config, zone).filter((_, i) => i !== index),
  );

export const updateField = (
  config: SpreadsheetPivot,
  zone: Zone,
  index: number,
  patch: Partial<PivotAnyField>,
) =>
  patchZone(
    zone,
    zoneFields(config, zone).map((f, i) =>
      i === index ? { ...f, ...patch } : f,
    ),
  );

export const moveField = (
  config: SpreadsheetPivot,
  zone: Zone,
  from: number,
  to: number,
) => patchZone(zone, arrayMove(zoneFields(config, zone), from, to));

export interface PivotFilterOption {
  key: string;
  label: string;
}

/** Các giá trị của cột để tích chọn, xếp như trong bảng pivot. */
export function filterOptions(
  field: PivotAnyField,
  source: PivotSource,
): PivotFilterOption[] {
  const keys = source.records.map((r) =>
    pivotKeyOf(r.cell(field.col), field.dateGroup),
  );
  return [...new Map(keys.map((k) => [k.key, k])).values()].sort(
    comparePivotKeys,
  );
}
