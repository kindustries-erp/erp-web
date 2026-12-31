import * as React from "react";
import { normalizeSelectionRange } from "@/v2/core/spreadsheet-core";
import { V2Text } from "@/v2/shared/components";
import "../../../reconciliation.locale";
import { useReconciliationSheetGrid } from "./ReconciliationSheetGrid.hook";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { SheetGridHead } from "./SheetGridHead";
import { SheetGridRow } from "./SheetGridRow";
import { SheetGridStats } from "./SheetGridStats";
import { SHEET_ROW_HEIGHT } from "./useSheetGridSelection";

const Spacer: React.FC<{ rows: number; span: number }> = ({ rows, span }) =>
  rows > 0 ? (
    <tr aria-hidden>
      <td
        colSpan={span}
        className="p-0"
        style={{ height: rows * SHEET_ROW_HEIGHT }}
      />
    </tr>
  ) : null;

/**
 * Bảng đối soát như một sheet Excel: ghim cột đầu, hàng tổng dính trên, chọn vùng và phím tắt như Excel. Chỉ ô vàng
 * nhận nội dung. Chỉ vẽ các hàng đang thấy.
 */
export const ReconciliationSheetGrid: React.FC<ReconciliationSheetGridProps> = (
  props,
) => {
  const { columns, rows } = props;
  const grid = useReconciliationSheetGrid(props);
  const activeId = React.useId();
  const { start, end } = grid.window;
  const lastPinnedKey = Object.keys(grid.offsets).pop();
  const range = grid.selection && normalizeSelectionRange(grid.selection);
  const active = grid.selection?.start;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={grid.scrollRef}
        role="group"
        tabIndex={0}
        aria-label={props.ariaLabel}
        aria-activedescendant={active ? activeId : undefined}
        data-testid="reconciliation-sheet-grid"
        className="min-h-0 flex-1 overflow-auto overscroll-contain outline-none"
        {...grid.handlers}
      >
        <table
          aria-label={props.ariaLabel}
          aria-rowcount={rows.length}
          className="table-fixed select-none border-separate border-spacing-0"
          style={{ width: columns.reduce((sum, c) => sum + c.width, 0) }}
        >
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <SheetGridHead
            columns={columns}
            totals={props.totals}
            view={props.view}
            onViewChange={props.onViewChange}
            offsets={grid.offsets}
            lastPinnedKey={lastPinnedKey}
          />
          <tbody>
            <Spacer rows={start} span={columns.length} />
            {rows.slice(start, end).map((row, i) => {
              const index = start + i;
              const selected =
                range && index >= range.minRow && index <= range.maxRow;
              return (
                <SheetGridRow
                  key={row.id}
                  row={row}
                  index={index}
                  columns={columns}
                  describeCell={props.describeCell}
                  getEditor={props.getEditor}
                  onOpenLink={props.onOpenLink}
                  onRemoveRow={props.onRemoveRow}
                  offsets={grid.offsets}
                  lastPinnedKey={lastPinnedKey}
                  highlighted={row.id === props.highlightRowId}
                  editing={grid.editing?.rowId === row.id ? grid.editing : null}
                  selectedFrom={selected ? range.minCol : -1}
                  selectedTo={selected ? range.maxCol : -1}
                  activeCol={active?.row === index ? active.col : -1}
                  activeId={activeId}
                  actions={grid.actions}
                />
              );
            })}
            <Spacer rows={rows.length - end} span={columns.length} />
          </tbody>
        </table>
        {rows.length === 0 && (
          <V2Text color="muted" className="sticky left-0 p-6">
            {props.emptyLabel}
          </V2Text>
        )}
      </div>
      <SheetGridStats stats={grid.stats} />
    </div>
  );
};
ReconciliationSheetGrid.displayName = "ReconciliationSheetGrid";
