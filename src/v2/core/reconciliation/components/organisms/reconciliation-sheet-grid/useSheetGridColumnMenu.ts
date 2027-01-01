import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ListFilter,
  Pin,
  PinOff,
} from "lucide-react";
import {
  colIndexToLetters,
  normalizeSelectionRange,
  type SelectionRange,
} from "@/v2/core/spreadsheet-core";
import type { V2ContextMenuGroup } from "@/v2/shared/components";
import {
  filterOfValue,
  withSheetFilter,
} from "../../../domain/rules/sheetFilter.rule";
import { stepTarget } from "../../../domain/rules/sheetLayout.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import type { SheetGridSelection } from "./useSheetGridSelection";

/** Phần menu chuột phải về cách xem: lọc theo ô, đổi chỗ, cố định, ẩn hiện cột. */
export function useSheetGridColumnMenu(
  props: ReconciliationSheetGridProps,
  selection: SelectionRange,
  select: SheetGridSelection["select"],
) {
  const k = useReconciliationText();
  return (): V2ContextMenuGroup[] => {
    const { columns, rows, layout } = props;
    const { start } = selection;
    const { minCol, maxCol } = normalizeSelectionRange(selection);
    const column = columns[start.col];
    const keys = columns.slice(minCol, maxCol + 1);
    const hideable = keys.filter((c) => !c.required).map((c) => c.key);
    const groups: V2ContextMenuGroup[] = [
      {
        id: "view",
        items: [
          {
            id: "filterValue",
            label: k("sheetGrid.menu.filterValue"),
            icon: ListFilter,
            onClick: () =>
              props.onViewChange(
                withSheetFilter(
                  props.view,
                  column.key,
                  filterOfValue(column, rows[start.row].cells[column.key]),
                ),
              ),
          },
        ],
      },
    ];
    if (!layout) return groups;
    const step = (to: "left" | "right") => {
      const before = stepTarget(columns, minCol, maxCol, to);
      const by = to === "left" ? -1 : 1;
      return {
        disabled: before === undefined,
        onClick: () => {
          if (before === undefined) return;
          layout.onMove(
            keys.map((c) => c.key),
            before,
          );
          // Vùng chọn đi theo cột để bấm tiếp được.
          select({
            start: { row: selection.start.row, col: minCol + by },
            end: { row: selection.end.row, col: maxCol + by },
          });
        },
      };
    };
    const last = (columns[maxCol].position ?? maxCol) + 1;
    groups.push(
      {
        id: "order",
        items: [
          {
            id: "moveLeft",
            label: k("sheetGrid.menu.moveLeft"),
            icon: ArrowLeft,
            ...step("left"),
          },
          {
            id: "moveRight",
            label: k("sheetGrid.menu.moveRight"),
            icon: ArrowRight,
            ...step("right"),
          },
          {
            id: "pin",
            label: k("sheetGrid.menu.pin", {
              letter: colIndexToLetters(last - 1),
            }),
            icon: Pin,
            disabled: last === layout.pinned,
            onClick: () => layout.onPin(last),
          },
          {
            id: "unpin",
            label: k("sheetGrid.menu.unpin"),
            icon: PinOff,
            disabled: !layout.pinned,
            onClick: () => layout.onPin(0),
          },
        ],
      },
      {
        id: "columns",
        items: [
          {
            id: "hide",
            label: k("sheetGrid.menu.hide"),
            icon: EyeOff,
            disabled: !hideable.length,
            disabledReason: k("sheetGrid.menu.hideLocked"),
            onClick: () => layout.onHide(hideable),
          },
          ...(layout.hasHidden
            ? [
                {
                  id: "show",
                  label: k("sheetGrid.menu.show"),
                  icon: Eye,
                  onClick: layout.onShowAll,
                },
              ]
            : []),
        ],
      },
    );
    return groups;
  };
}
