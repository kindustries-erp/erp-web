import * as React from "react";
import {
  ArrowDownToLine,
  ClipboardPaste,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  ListFilter,
  Scissors,
} from "lucide-react";
import {
  writeClipboardText,
  type SelectionRange,
} from "@/v2/core/spreadsheet-core";
import type {
  V2ContextMenuGroup,
  V2ContextMenuPosition,
} from "@/v2/shared/components";
import {
  filterOfValue,
  withSheetFilter,
} from "../../../domain/rules/sheetFilter.rule";
import { hasEditableCell } from "../../../domain/rules/sheetSelection.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import type { SheetGridEdits } from "./useSheetGridEdits";
import { hitRange, type SheetGridSelection } from "./useSheetGridSelection";

const canReadClipboard = () =>
  window.isSecureContext && Boolean(navigator.clipboard?.readText);

interface Params {
  props: ReconciliationSheetGridProps;
  grid: SheetGridSelection;
  selection: SelectionRange;
  edits: SheetGridEdits;
}

/** Menu chuột phải: chép, cắt, dán, chép xuống, xóa. Bấm ngoài vùng đang chọn thì chọn chỗ vừa bấm. */
export function useSheetGridMenu({ props, grid, selection, edits }: Params) {
  const k = useReconciliationText();
  const [position, setPosition] = React.useState<V2ContextMenuPosition | null>(
    null,
  );
  const close = React.useCallback(() => setPosition(null), []);

  const { start, end } = selection;
  const viewItems = () => {
    const column = props.columns[start.col];
    const keys = props.columns
      .slice(Math.min(start.col, end.col), Math.max(start.col, end.col) + 1)
      .filter((c) => !c.required)
      .map((c) => c.key);
    const items: V2ContextMenuGroup["items"] = [
      {
        id: "filterValue",
        label: k("sheetGrid.menu.filterValue"),
        icon: ListFilter,
        onClick: () =>
          props.onViewChange(
            withSheetFilter(
              props.view,
              column.key,
              filterOfValue(column, props.rows[start.row].cells[column.key]),
            ),
          ),
      },
    ];
    const { onHideColumns, onShowColumns } = props;
    if (onHideColumns) {
      items.push({
        id: "hide",
        label: k("sheetGrid.menu.hide"),
        icon: EyeOff,
        disabled: !keys.length,
        disabledReason: k("sheetGrid.menu.hideLocked"),
        onClick: () => onHideColumns(keys),
      });
    }
    if (onShowColumns) {
      items.push({
        id: "show",
        label: k("sheetGrid.menu.show"),
        icon: Eye,
        onClick: onShowColumns,
      });
    }
    return items;
  };

  const groups = (): V2ContextMenuGroup[] => {
    const locked = !hasEditableCell(props, selection);
    const noSource = !canReadClipboard() && edits.copied.current === null;
    const act = (run: () => unknown) => async () => {
      await run();
      grid.focusGrid();
    };
    const paste = async () => {
      const text = canReadClipboard()
        ? await navigator.clipboard.readText().catch(() => null)
        : null;
      const source = text ?? edits.copied.current;
      if (source) edits.paste(source);
    };
    const copy = () => writeClipboardText(edits.copyText());
    return [
      {
        id: "clipboard",
        items: [
          {
            id: "copy",
            label: k("sheetGrid.menu.copy"),
            icon: Copy,
            shortcut: "Ctrl+C",
            onClick: act(copy),
          },
          {
            id: "cut",
            label: k("sheetGrid.menu.cut"),
            icon: Scissors,
            shortcut: "Ctrl+X",
            disabled: locked,
            disabledReason: k("sheetGrid.readOnlyCell"),
            onClick: act(async () => {
              if (await copy()) edits.clear();
            }),
          },
          {
            id: "paste",
            label: k("sheetGrid.menu.paste"),
            icon: ClipboardPaste,
            shortcut: "Ctrl+V",
            disabled: locked || noSource,
            disabledReason: locked
              ? k("sheetGrid.readOnlyCell")
              : k("sheetGrid.menu.pasteHint"),
            onClick: act(paste),
          },
        ],
      },
      {
        id: "edit",
        items: [
          {
            id: "fillDown",
            label: k("sheetGrid.menu.fillDown"),
            icon: ArrowDownToLine,
            shortcut: "Ctrl+D",
            disabled: locked,
            disabledReason: k("sheetGrid.readOnlyCell"),
            onClick: act(() => edits.fill("down")),
          },
          {
            id: "clear",
            label: k("sheetGrid.menu.clear"),
            icon: Eraser,
            shortcut: "Delete",
            disabled: locked,
            disabledReason: k("sheetGrid.readOnlyCell"),
            onClick: act(edits.clear),
          },
        ],
      },
      { id: "view", items: viewItems() },
    ];
  };

  return {
    position,
    groups: position ? groups() : [],
    close,
    onContextMenu: (event: React.MouseEvent) => {
      const hit = grid.hitAt(event);
      if (!hit) return;
      event.preventDefault();
      const between = (n: number, a: number, b: number) =>
        n >= Math.min(a, b) && n <= Math.max(a, b);
      const inside =
        grid.selection !== null &&
        (hit.axis === "col" || between(hit.row, start.row, end.row)) &&
        (hit.axis === "row" || between(hit.col, start.col, end.col));
      if (!inside) grid.select(hitRange(hit.axis, hit, hit), false);
      grid.focusGrid();
      setPosition({ x: event.clientX, y: event.clientY });
    },
  };
}
