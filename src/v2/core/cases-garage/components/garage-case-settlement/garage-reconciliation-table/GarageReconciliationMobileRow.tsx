import type { V2DrawerLinesColumn } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import type { GarageReconciliationRow } from "../garageReconciliation.type";
import {
  GarageReconciliationCell,
  hasReconciliationCell,
} from "./GarageReconciliationCell";
import type {
  GarageReconciliationActions,
  GarageReconciliationColumnId,
} from "./GarageReconciliationTable.type";

const DETAILS: readonly GarageReconciliationColumnId[] = [
  "voucher",
  "statement",
  "invoice",
  "status",
];

export interface GarageReconciliationMobileRowProps extends GarageReconciliationActions {
  row: GarageReconciliationRow;
  columns: Pick<V2DrawerLinesColumn, "id" | "header">[];
}

/** Một dòng trên điện thoại: hạng mục và số tiền ở trên, chứng từ có mới hiện, thao tác ở cuối. */
export function GarageReconciliationMobileRow({
  row,
  columns,
  ...actions
}: GarageReconciliationMobileRowProps) {
  const cell = (column: GarageReconciliationColumnId) => (
    <GarageReconciliationCell column={column} row={row} {...actions} />
  );
  return (
    <li className="space-y-1.5 px-3 py-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">{cell("item")}</div>
        {cell("amount")}
      </div>
      <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
        {DETAILS.filter((id) => hasReconciliationCell(id, row)).map((id) => (
          <div key={id} className="contents">
            <dt className="text-xs text-muted-fg">
              {columns.find((column) => column.id === id)?.header}
            </dt>
            <dd className="min-w-0">{cell(id)}</dd>
          </div>
        ))}
      </dl>
      {cell("actions")}
    </li>
  );
}
