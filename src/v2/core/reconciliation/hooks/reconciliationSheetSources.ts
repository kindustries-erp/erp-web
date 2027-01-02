import {
  sheetCellFormula,
  sheetTotalFormula,
  type SheetFormulaContext,
  type SheetFormulaView,
} from "../domain/rules/sheetCellFormula.rule";
import { FLOW_TEXT } from "../domain/rules/reconciliationFormulaSheet.rule";
import { withSheetFilter } from "../domain/rules/sheetFilter.rule";
import { EMPTY_SHEET_VIEW } from "../domain/rules/sheetGrid.rule";
import type {
  ReconciliationFormulaFilter,
  ReconciliationFormulaSource,
  ReconciliationSheetSpec,
} from "../domain/types/reconciliationFormula.types";
import {
  INITIAL_RECONCILIATION_FILTERS,
  type ReconciliationSheet,
  type ReconciliationUiState,
} from "../domain/types/reconciliationUi.types";
import type {
  SheetGridColumn,
  SheetGridRow,
} from "../domain/types/sheetGrid.types";
import type { ReconciliationSheetViewInput } from "./useReconciliationSheetView";

interface SheetColumns {
  all: SheetGridColumn[];
  visible: SheetGridColumn[];
  hidden: SheetGridColumn[];
}

interface Input<Sheet extends string, Row extends SheetGridRow> {
  input: ReconciliationSheetViewInput<Sheet, Row>;
  columnsOf: (sheet: ReconciliationSheet<Sheet>) => SheetColumns;
  shownRows: (sheet: Sheet, columns: SheetGridColumn[]) => Row[];
  /** Phần trạng thái bỏ mọi điều kiện đang có ở một sheet. */
  cleared: (sheet: Sheet) => Partial<ReconciliationUiState<Sheet>>;
}

const VERDICT_KEY = "verdict";
const never = () => false;

/** Số liệu để tải về, chép sang bảng mới và viết công thức của ô đang đứng. Chỉ tính khi được gọi. */
export function reconciliationSheetSources<
  Sheet extends string,
  Row extends SheetGridRow,
>({ input, columnsOf, shownRows, cleared }: Input<Sheet, Row>) {
  const { sheets, ui, rowsOf, k } = input;
  let specs: Record<Sheet, ReconciliationSheetSpec<Row>> | undefined;
  // Hàng của sheet nào đi với cách tính của sheet đó.
  const specOf = (key: Sheet) =>
    (specs ??= input.specsOf())[key] as unknown as ReconciliationSheetSpec;

  /** Mọi sheet đúng như đang hiện, kèm ô đã điền. */
  const shownSheets = () =>
    sheets.map((s) => {
      const columns = columnsOf(s);
      const rows = shownRows(s.key, columns.all);
      return {
        key: s.key,
        label: s.label,
        columns: columns.visible,
        rows,
        totals: input.totalsOf(s.key, rows, columns.all),
      };
    });

  /** Điều kiện lọc theo cột, mỗi điều kiện kèm các hàng khớp riêng nó. */
  const filtersOf = (
    key: Sheet,
    columns: SheetGridColumn[],
    bare: ReconciliationUiState<Sheet>,
  ): ReconciliationFormulaFilter[] => {
    const ids = (state: ReconciliationUiState<Sheet>) =>
      new Set(rowsOf(key, columns, state, never).map((r) => r.id));
    const active = Object.entries(ui.views[key]?.filters ?? {});
    const filters = active.map(([column, filter]) => ({
      key: column,
      rowIds: ids({
        ...bare,
        views: {
          ...bare.views,
          [key]: withSheetFilter(EMPTY_SHEET_VIEW, column, filter),
        },
      }),
    }));
    return input.fillSheets.includes(key) && ui.verdict !== "all"
      ? [
          ...filters,
          { key: VERDICT_KEY, rowIds: ids({ ...bare, verdict: ui.verdict }) },
        ]
      : filters;
  };

  /** Đủ hàng và cột, theo thứ tự đang xếp; phần đang không hiện thì đánh dấu ẩn. */
  const formulaSheets = (): ReconciliationFormulaSource[] =>
    sheets.map((sheet) => {
      const columns = columnsOf(sheet);
      const target = sheet.key;
      const open = { ...ui, ...cleared(target) };
      const bare = { ...open, ...INITIAL_RECONCILIATION_FILTERS };
      const everything = rowsOf(target, columns.all, bare, never);
      // Ô tìm kiếm, "hàng đã sửa", "trong kỳ" không có trong Excel nên chỉ ẩn hàng.
      const searched = new Set(
        rowsOf(
          target,
          columns.all,
          { ...ui, verdict: "all", views: open.views },
          never,
        ).map((r) => r.id),
      );
      const filters = filtersOf(target, columns.all, bare);
      const visible = everything.filter(
        (r) => searched.has(r.id) && filters.every((f) => f.rowIds.has(r.id)),
      );
      return {
        key: target,
        label: sheet.label,
        columns: columns.all,
        rows: everything,
        // Hàng vừa điền trang còn giữ lại thì ở đây theo bộ lọc, nên tổng cũng tính lại theo các hàng đó.
        totals: input.totalsOf(target, visible, columns.all),
        hiddenKeys: columns.hidden.map((c) => c.key),
        hiddenRowIds: new Set(
          everything.filter((r) => !searched.has(r.id)).map((r) => r.id),
        ),
        filters,
        spec: specOf(target),
      };
    });

  const viewOf = (key: string): SheetFormulaView | undefined => {
    const sheet = sheets.find((s) => s.key === key);
    return (
      sheet && {
        label: sheet.label,
        columns: columnsOf(sheet).all,
        spec: specOf(sheet.key),
      }
    );
  };

  /** Công thức của sheet đang xem, dựng khi người dùng đứng vào ô hoặc rê chuột lên hàng tổng. */
  const formulasOf = (key: Sheet, rows: Row[]) => {
    let context: SheetFormulaContext | undefined;
    const current = () =>
      (context ??= {
        ...viewOf(key)!,
        rows,
        rowAt: new Map(rows.map((r, i) => [r.id, i + 1])),
        sheetOf: viewOf,
        flow: { header: k("page.flowColumn"), text: FLOW_TEXT },
      });
    return {
      cell: (rowId: string, column: string) =>
        sheetCellFormula(current(), rowId, column),
      total: (column: string, split: boolean) =>
        sheetTotalFormula(current(), column, split),
    };
  };

  return { shownSheets, formulaSheets, formulasOf };
}
