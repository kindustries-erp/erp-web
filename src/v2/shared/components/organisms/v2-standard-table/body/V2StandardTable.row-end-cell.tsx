import {
  V2TableRowHoverActions,
  hasRowActions,
} from "@/v2/shared/components/molecules/v2-table-row-actions";
import {
  V2TableRowLeadInfo,
  type V2LeadInfoItem,
} from "@/v2/shared/components/molecules/v2-table-row-lead-info";
import { TableCell } from "@/v2/shared/ui";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { V2_ROW_ACTIONS_COLUMN_WIDTH } from "../header/V2StandardTable.header";

interface V2TableRowEndCellProps<T> {
  row: T;
  groups: V2RowActionGroup[];
  leadInfo?: V2LeadInfoItem<T>[];
}

/** Ô cuối dòng, dính mép phải: menu thao tác nổi và khối thông tin nổi bên trái. Nằm dưới header và hàng tổng. */
export function V2TableRowEndCell<T>({
  row,
  groups,
  leadInfo,
}: V2TableRowEndCellProps<T>) {
  return (
    <TableCell
      style={{ minWidth: V2_ROW_ACTIONS_COLUMN_WIDTH }}
      className="pointer-events-none sticky right-0 z-[5] border-none bg-transparent p-0"
    >
      {leadInfo && <V2TableRowLeadInfo row={row} items={leadInfo} />}
      {hasRowActions(groups) && <V2TableRowHoverActions groups={groups} />}
    </TableCell>
  );
}
