import * as React from "react";
import { X } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridEditor,
  SheetGridValue,
} from "../../../domain/types/sheetGrid.types";
import type { SheetGridActions } from "./ReconciliationSheetGrid.hook";
import type { SheetGridActiveCell } from "./ReconciliationSheetGrid.type";
import { SheetGridCellEditor } from "./SheetGridCellEditor";
import { sheetCellClass } from "./SheetGrid.styles";

export interface SheetGridCellProps {
  rowId: string;
  column: SheetGridColumn;
  value: SheetGridValue;
  cell?: SheetGridCellView;
  left?: number;
  lastPinned: boolean;
  highlighted: boolean;
  selected: boolean;
  /** Có: ô đang đứng, chuỗi này là id để trình đọc màn hình biết. */
  activeId?: string;
  /** Có: ô đang sửa. */
  editing: SheetGridActiveCell | null;
  getEditor?: (rowId: string, key: string) => SheetGridEditor;
  actions: SheetGridActions;
  onOpenLink?: (rowId: string, key: string) => void;
  onRemoveRow?: (rowId: string) => void;
}

export const SheetGridCell: React.FC<SheetGridCellProps> = (props) => {
  const { rowId, column, value, cell, actions, editing } = props;
  const { key } = column;
  const text = formatSheetCell(value, column.format);
  const editable = Boolean(cell?.editable);
  return (
    <td
      id={props.activeId}
      style={props.left === undefined ? undefined : { left: props.left }}
      className={sheetCellClass(column, {
        pinned: props.left !== undefined,
        lastPinned: props.lastPinned,
        editable,
        filled: Boolean(cell?.filled),
        highlighted: props.highlighted,
        editing: Boolean(editing),
        selected: props.selected,
        active: props.activeId !== undefined,
      })}
      title={editing ? undefined : text || undefined}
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
      ) : cell?.removeLabel ? (
        <V2Button
          variant="ghost"
          size="icon-xs"
          tabIndex={-1}
          aria-label={cell.removeLabel}
          title={cell.removeLabel}
          onClick={() => props.onRemoveRow?.(rowId)}
        >
          <X aria-hidden className="h-3.5 w-3.5" />
        </V2Button>
      ) : cell?.badge && text ? (
        <V2Badge size="xs" variant={cell.badge} className="max-w-full truncate">
          {text}
        </V2Badge>
      ) : cell?.link && text ? (
        <V2Button
          variant="link"
          size="xs"
          tabIndex={-1}
          className="h-auto max-w-full justify-start truncate p-0 text-foreground underline decoration-primary underline-offset-2"
          onClick={(event) => !event.shiftKey && props.onOpenLink?.(rowId, key)}
        >
          {text}
        </V2Button>
      ) : (
        <V2Text
          as="span"
          variant="body-sm"
          className={cn(
            "block truncate",
            !text && "text-muted-foreground",
            column.pinned && column.tone === "fill" && "font-medium",
          )}
        >
          {text || cell?.placeholder}
        </V2Text>
      )}
    </td>
  );
};
SheetGridCell.displayName = "SheetGridCell";
