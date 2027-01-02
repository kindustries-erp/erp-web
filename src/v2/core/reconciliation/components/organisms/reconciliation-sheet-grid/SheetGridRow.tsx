import * as React from "react";
import {
  rangeCellDecor,
  type NormalizedRange,
} from "@/v2/core/spreadsheet-core";
import { cn } from "@/v2/shared/utils/cn";
import type {
  ReconciliationSheetGridProps,
  SheetGridActiveCell,
} from "./ReconciliationSheetGrid.type";
import { SheetGridCell } from "./SheetGridCell";
import { sheetRulerClass } from "./SheetGrid.styles";
import type { SheetGridActions } from "./useSheetGridEditing";

export interface SheetGridRowProps extends Pick<
  ReconciliationSheetGridProps,
  | "columns"
  | "describeCell"
  | "getEditor"
  | "onOpenLink"
  | "onRemoveRow"
  | "onAcceptSuggestion"
  | "onAdd"
> {
  row: ReconciliationSheetGridProps["rows"][number];
  index: number;
  offsets: Record<string, number>;
  lastPinnedKey?: string;
  highlighted: boolean;
  edited: boolean;
  /** Có: ô đang sửa nằm ở hàng này. */
  editing: SheetGridActiveCell | null;
  /** Vùng chọn, chỉ truyền cho hàng nằm trong vùng để hàng khác không vẽ lại. */
  range: NormalizedRange | null;
  /** Cột của ô đang đứng; -1 là không ở hàng này. */
  activeCol: number;
  activeId: string;
  /** Có: hiện nút kéo chép ở ô cuối của vùng chọn trong hàng này. */
  onFillStart?: (event: React.MouseEvent) => void;
  actions: SheetGridActions;
}

/** Một hàng. Ghi nhớ kết quả vẽ để di chuyển vùng chọn chỉ vẽ lại các hàng liên quan. */
export const SheetGridRow = React.memo<SheetGridRowProps>((props) => {
  const { row, editing, range, index } = props;
  return (
    <tr aria-rowindex={index + 1}>
      <th
        scope="row"
        data-row-header={index}
        className={cn(
          sheetRulerClass(range !== null, props.edited),
          "left-0 z-[2]",
        )}
      >
        {index + 1}
      </th>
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
          edited={props.edited}
          selected={
            range !== null && col >= range.minCol && col <= range.maxCol
          }
          decor={range ? rangeCellDecor(index, col, range) : undefined}
          onFillStart={col === range?.maxCol ? props.onFillStart : undefined}
          activeId={col === props.activeCol ? props.activeId : undefined}
          editing={editing?.key === c.key ? editing : null}
          getEditor={props.getEditor}
          actions={props.actions}
          onOpenLink={props.onOpenLink}
          onRemoveRow={props.onRemoveRow}
          onAcceptSuggestion={props.onAcceptSuggestion}
          onAdd={props.onAdd}
        />
      ))}
    </tr>
  );
});
SheetGridRow.displayName = "SheetGridRow";
