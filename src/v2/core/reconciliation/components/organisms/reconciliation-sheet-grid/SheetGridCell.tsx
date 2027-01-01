import * as React from "react";
import { ArrowUpRight, X } from "lucide-react";
import {
  SPREADSHEET_RANGE_TINT,
  type RangeCellDecor,
} from "@/v2/core/spreadsheet-core";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridEditor,
  SheetGridValue,
} from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { SheetGridActiveCell } from "./ReconciliationSheetGrid.type";
import { SheetGridCellEditor } from "./SheetGridCellEditor";
import {
  SHEET_FLOW_CLASS,
  sheetCellClass,
  signedFlow,
} from "./SheetGrid.styles";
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
}

export const SheetGridCell: React.FC<SheetGridCellProps> = (props) => {
  const { rowId, column, value, cell, actions, editing } = props;
  const { key } = column;
  const k = useReconciliationText();
  const text = formatSheetCell(value, column.format);
  const editable = Boolean(cell?.editable);
  const flow =
    cell?.flow ??
    column.flow ??
    (column.signed ? signedFlow(value) : undefined);
  const openLink = (event: React.MouseEvent) =>
    !event.shiftKey && props.onOpenLink?.(rowId, key);
  const active = props.activeId !== undefined;
  const opensLink = editable && !editing && Boolean(cell?.link && text);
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
          : [text, cell?.changed].filter(Boolean).join(". ") || undefined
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
      ) : cell?.link && text && !editable ? (
        <V2Button
          variant="link"
          size="xs"
          tabIndex={-1}
          className="h-auto max-w-full justify-start truncate p-0 text-foreground underline decoration-primary underline-offset-2"
          onClick={openLink}
        >
          {text}
        </V2Button>
      ) : (
        <V2Text
          as="span"
          variant="body-sm"
          className={cn(
            "block truncate",
            opensLink && "pr-5",
            !text && "text-muted-foreground",
            flow && SHEET_FLOW_CLASS[flow],
            cell?.flow && "font-semibold",
            column.pinned && column.tone === "fill" && "font-medium",
          )}
        >
          {cell?.flow && text && (cell.flow === "in" ? "↓ " : "↑ ")}
          {text || cell?.placeholder}
        </V2Text>
      )}
      {opensLink && (
        // Ô vừa sửa được vừa là liên kết: bấm ô để chọn, bấm đúp để đổi, bấm nút này để mở chứng từ.
        <V2Button
          variant="ghost"
          size="icon-xs"
          tabIndex={-1}
          aria-label={k("sheetGrid.openLink", { code: text })}
          title={k("sheetGrid.openLink", { code: text })}
          onClick={openLink}
          onDoubleClick={(event) => event.stopPropagation()}
          className="absolute right-0.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        >
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </V2Button>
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
