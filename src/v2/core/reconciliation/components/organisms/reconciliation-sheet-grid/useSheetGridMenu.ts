import * as React from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  ClipboardPaste,
  Copy,
  Eraser,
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
import { hasEditableCell } from "../../../domain/rules/sheetSelection.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import type { SheetGridEdits } from "./useSheetGridEdits";
import { useSheetGridColumnMenu } from "./useSheetGridColumnMenu";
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
  const columnGroups = useSheetGridColumnMenu(props, selection, grid.select);

  const groups = (): V2ContextMenuGroup[] => {
    const locked = !hasEditableCell(props, selection);
    const noSource = !canReadClipboard() && edits.copied.current === null;
    const row = props.rows[start.row];
    const key = props.columns[start.col]?.key;
    const rowItems = row ? (props.getRowMenu?.(row.id) ?? []) : [];
    if (row && key && props.describeCell?.(row.id, key)?.link) {
      rowItems.unshift({
        id: "openLink",
        label: k("sheetGrid.openLink", { code: String(row.cells[key]) }),
        icon: ArrowUpRight,
        onClick: () => props.onOpenLink?.(row.id, key),
      });
    }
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
      // Chọn xong thì lưới nhận phím tiếp, như các lệnh ở trên.
      ...[
        ...(row && rowItems.length ? [{ id: "row", items: rowItems }] : []),
        ...columnGroups(),
      ].map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          onClick: act(() => item.onClick?.()),
        })),
      })),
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
