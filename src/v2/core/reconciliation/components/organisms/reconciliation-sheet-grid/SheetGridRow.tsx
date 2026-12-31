import * as React from "react";
import type {
  ReconciliationSheetGridProps,
  SheetGridActiveCell,
} from "./ReconciliationSheetGrid.type";
import type { SheetGridActions } from "./ReconciliationSheetGrid.hook";
import { SheetGridCell } from "./SheetGridCell";

export interface SheetGridRowProps extends Pick<
  ReconciliationSheetGridProps,
  "columns" | "describeCell" | "getEditor" | "onOpenLink" | "onRemoveRow"
> {
  row: ReconciliationSheetGridProps["rows"][number];
  index: number;
  offsets: Record<string, number>;
  lastPinnedKey?: string;
  highlighted: boolean;
  /** Có: ô đang sửa nằm ở hàng này. */
  editing: SheetGridActiveCell | null;
  /** Cột đầu và cuối của phần đang chọn trong hàng; -1 là không chọn. */
  selectedFrom: number;
  selectedTo: number;
  /** Cột của ô đang đứng; -1 là không ở hàng này. */
  activeCol: number;
  activeId: string;
  actions: SheetGridActions;
}

/** Một hàng. Ghi nhớ kết quả vẽ để di chuyển vùng chọn chỉ vẽ lại các hàng liên quan. */
export const SheetGridRow = React.memo<SheetGridRowProps>((props) => {
  const { row, editing } = props;
  return (
    <tr aria-rowindex={props.index + 1}>
      {props.columns.map((c, col) => (
        <SheetGridCell
          key={c.key}
          rowId={row.id}
          column={c}
          value={row.cells[c.key] ?? null}
          cell={props.describeCell?.(row.id, c.key)}
          left={props.offsets[c.key]}
          lastPinned={c.key === props.lastPinnedKey}
          highlighted={props.highlighted}
          selected={col >= props.selectedFrom && col <= props.selectedTo}
          activeId={col === props.activeCol ? props.activeId : undefined}
          editing={editing?.key === c.key ? editing : null}
          getEditor={props.getEditor}
          actions={props.actions}
          onOpenLink={props.onOpenLink}
          onRemoveRow={props.onRemoveRow}
        />
      ))}
    </tr>
  );
});
SheetGridRow.displayName = "SheetGridRow";
