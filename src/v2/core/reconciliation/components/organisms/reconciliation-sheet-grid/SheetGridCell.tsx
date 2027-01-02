import * as React from "react";
import {
  SPREADSHEET_RANGE_TINT,
  type RangeCellDecor,
} from "@/v2/core/spreadsheet-core";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridEditor,
  SheetGridValue,
} from "../../../domain/types/sheetGrid.types";
import type { SheetGridActiveCell } from "./ReconciliationSheetGrid.type";
import { SheetGridCellEditor } from "./SheetGridCellEditor";
import { SheetGridCellContent } from "./SheetGridCellContent";
import { sheetCellClass } from "./SheetGrid.styles";
import type { SheetGridActions } from "./useSheetGridEditing";

export interface SheetGridCellProps {
  rowId: string;
  column: SheetGridColumn;
  value: SheetGridValue;
  cell?: SheetGridCellView;
  left?: number;
  lastPinned: boolean;
  highlighted: boolean;
  edited: boolean;
  selected: boolean;
  /** Nền và viền khi nằm trong vùng chọn nhiều ô. */
  decor?: RangeCellDecor;
  onFillStart?: (event: React.MouseEvent) => void;
  /** Có: ô đang đứng, chuỗi này là id để trình đọc màn hình biết. */
  activeId?: string;
  /** Có: ô đang sửa. */
  editing: SheetGridActiveCell | null;
  getEditor?: (rowId: string, key: string) => SheetGridEditor;
  actions: SheetGridActions;
  onOpenLink?: (rowId: string, key: string) => void;
  onRemoveRow?: (rowId: string) => void;
  onAcceptSuggestion?: (rowId: string, key: string) => void;
  onAdd?: (rowId: string, key: string) => void;
}

export const SheetGridCell: React.FC<SheetGridCellProps> = (props) => {
  const { rowId, column, value, cell, actions, editing } = props;
  const { key } = column;
  const text = formatSheetCell(value, column.format);
  const editable = Boolean(cell?.editable);
  const openLink = (event: React.MouseEvent) =>
    !event.shiftKey && props.onOpenLink?.(rowId, key);
  const active = props.activeId !== undefined;
  return (
    <td
      id={props.activeId}
      style={{
        left: props.left,
        boxShadow: props.decor?.shadow,
        // Phủ màu lên nền sẵn có để vẫn phân biệt ô vàng khi đang chọn.
        backgroundImage:
          props.decor?.inRange && !active ? SPREADSHEET_RANGE_TINT : undefined,
      }}
      className={sheetCellClass(column, {
        pinned: props.left !== undefined,
        lastPinned: props.lastPinned,
        editable: editable && !cell?.plain,
        filled: Boolean(cell?.filled) && !cell?.plain,
        changed: cell?.changed !== undefined && !cell.plain,
        edited: props.edited,
        highlighted: props.highlighted,
        editing: Boolean(editing),
        active,
      })}
      title={
        editing
          ? undefined
          : [text, cell?.changed, cell?.hint].filter(Boolean).join(". ") ||
            undefined
      }
      data-row={rowId}
      data-key={key}
      {...(editable && { "data-editable": "" })}
      {...(editing && { "data-editing": "" })}
      {...(props.selected && { "data-selected": "" })}
    >
      {editing && props.getEditor ? (
        <SheetGridCellEditor
          editor={props.getEditor(rowId, key)}
          value={value === "" ? null : value}
          initial={editing.initial}
          ariaLabel={column.header}
          onCommit={(next, step) => actions.commit(rowId, key, next, step)}
          onCancel={actions.cancel}
        />
      ) : (
        <SheetGridCellContent
          column={column}
          text={text}
          value={value}
          cell={cell}
          onOpenLink={openLink}
          onRemove={() => props.onRemoveRow?.(rowId)}
          onAccept={() => props.onAcceptSuggestion?.(rowId, key)}
          onAdd={() => props.onAdd?.(rowId, key)}
        />
      )}
      {cell?.changed !== undefined && !editing && (
        <span
          aria-hidden
          data-changed-mark=""
          className="pointer-events-none absolute right-0 top-0 border-4 border-b-transparent border-l-transparent border-r-[var(--edited)] border-t-[var(--edited)]"
        />
      )}
      {props.onFillStart && (
        <div
          aria-hidden
          data-fill-handle="true"
          onMouseDown={props.onFillStart}
          className="absolute bottom-0 right-0 z-[1] h-2 w-2 cursor-crosshair border border-card bg-primary"
        />
      )}
    </td>
  );
};
SheetGridCell.displayName = "SheetGridCell";
