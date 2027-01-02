import * as React from "react";
import { SpreadsheetCrosshair } from "@/v2/core/spreadsheet-core";
import { V2ContextMenu, V2Text } from "@/v2/shared/components";
import { zoneBands } from "../../../domain/rules/sheetLayout.rule";
import "../../../reconciliation.locale";
import { useReconciliationSheetGrid } from "./ReconciliationSheetGrid.hook";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { SheetGridHead } from "./SheetGridHead";
import { SheetGridInputBar } from "./SheetGridInputBar";
import { SheetGridRow } from "./SheetGridRow";
import { SheetGridRowCard } from "./SheetGridRowCard";
import { ROW_NUMBER_WIDTH, SHEET_ROW_HEIGHT } from "./sheetGridMetrics";
import { useSheetGridWidths } from "./useSheetGridWidths";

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
 * Bảng đối soát trông và thao tác như Bảng tính cá nhân: hàng A, B, C, số dòng, thanh nhập, vùng chọn, nút kéo, chuột
 * phải và phím tắt. Chỉ ô vàng nhận nội dung. Chỉ vẽ các hàng đang thấy.
 */
export const ReconciliationSheetGrid: React.FC<ReconciliationSheetGridProps> = (
  source,
) => {
  const widths = useSheetGridWidths(source);
  const props = { ...source, columns: widths.columns };
  const { columns, rows } = props;
  const grid = useReconciliationSheetGrid(props);
  const { range, menu } = grid;
  const { cellKey, ...input } = grid.input;
  const activeId = React.useId();
  const { start, end } = grid.window;
  const lastPinnedKey = Object.keys(grid.offsets).pop();
  const active = grid.selection?.start;
  const span = columns.length + 1;
  const activeRow = active && rows[active.row];
  // Chọn nhiều hàng hoặc đang kéo chép xuống thì ẩn thẻ, để không che các hàng bên dưới.
  const card =
    activeRow &&
    !grid.autoPicked &&
    range?.minRow === range?.maxRow &&
    columns[active.col] &&
    props.renderRowCard?.(activeRow.id, columns[active.col].key);

  const formulaBar = (
    <SheetGridInputBar
      key={`${props.sheetKey}:${cellKey}:${input.text}`}
      {...input}
    />
  );
  const body = (
    <div
      ref={grid.scrollRef}
      role="group"
      tabIndex={0}
      aria-label={props.ariaLabel}
      aria-activedescendant={active ? activeId : undefined}
      data-testid="reconciliation-sheet-grid"
      className="relative min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl border border-border bg-card shadow-xs outline-none"
      {...grid.handlers}
    >
      {active && columns[active.col] && (
        <SpreadsheetCrosshair
          row={`[aria-rowindex="${active.row + 1}"]`}
          col={`[data-key="${columns[active.col].key}"]`}
          cell="td[data-key]"
        />
      )}
      <table
        aria-label={props.ariaLabel}
        aria-rowcount={rows.length}
        className="table-fixed select-none border-separate border-spacing-0"
        style={{
          width: columns.reduce((sum, c) => sum + c.width, ROW_NUMBER_WIDTH),
        }}
      >
        <colgroup>
          <col style={{ width: ROW_NUMBER_WIDTH }} />
          {columns.map((c) => (
            <col key={c.key} style={{ width: c.width }} />
          ))}
        </colgroup>
        <SheetGridHead
          columns={columns}
          totals={props.totals}
          formulas={props.formulas}
          view={props.view}
          onViewChange={props.onViewChange}
          getFilterOptions={props.getFilterOptions}
          layout={props.layout}
          offsets={grid.offsets}
          lastPinnedKey={lastPinnedKey}
          range={range}
          widths={widths}
          drop={grid.columnDrop}
          bands={zoneBands(columns, (key) => key in grid.offsets)}
        />
        <tbody>
          <Spacer rows={start} span={span} />
          {rows.slice(start, end).map((row, i) => {
            const index = start + i;
            const selected =
              range !== null && index >= range.minRow && index <= range.maxRow;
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
                onAcceptSuggestion={props.onAcceptSuggestion}
                onAdd={props.onAdd}
                offsets={grid.offsets}
                lastPinnedKey={lastPinnedKey}
                highlighted={row.id === props.highlightRowId}
                edited={Boolean(props.editedRowIds?.has(row.id))}
                editing={grid.editing?.rowId === row.id ? grid.editing : null}
                range={selected ? range : null}
                activeCol={active?.row === index ? active.col : -1}
                activeId={activeId}
                onFillStart={
                  index === range?.maxRow ? grid.fillStart : undefined
                }
                actions={grid.actions}
              />
            );
          })}
          <Spacer rows={rows.length - end} span={span} />
        </tbody>
      </table>
      {rows.length === 0 && (
        <V2Text color="muted" className="sticky left-0 p-6">
          {props.emptyLabel}
        </V2Text>
      )}
    </div>
  );

  return (
    <>
      {props.children ? (
        props.children({ formulaBar, grid: body, stats: grid.stats })
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          {formulaBar}
          {body}
        </div>
      )}
      {card && (
        <SheetGridRowCard cellId={activeId} gridRef={grid.scrollRef}>
          {card}
        </SheetGridRowCard>
      )}
      <V2ContextMenu
        position={menu.position}
        groups={menu.groups}
        onClose={menu.close}
      />
    </>
  );
};
ReconciliationSheetGrid.displayName = "ReconciliationSheetGrid";
