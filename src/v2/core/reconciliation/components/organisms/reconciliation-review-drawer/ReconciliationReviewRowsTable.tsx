import * as React from "react";
import { V2StandardTable } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import type {
  ReconciliationReviewGroup,
  ReconciliationReviewRow,
} from "../../../domain/types/reconciliationReview.types";
import { reviewRowClassName } from "./ReconciliationReviewDrawer.columns";

interface Props {
  group: ReconciliationReviewGroup;
  columns: V2Column<ReconciliationReviewRow>[];
  selectedRows: string[];
  activeRowId: string | null;
  selectable: boolean;
  onSelectionChange: (group: ReconciliationReviewGroup, keys: string[]) => void;
  onRowClick: (row: ReconciliationReviewRow) => void;
}

/** Bảng dòng file của một nhóm, mở ra dưới dòng cha. */
export const ReconciliationReviewRowsTable: React.FC<Props> = ({
  group,
  columns,
  selectedRows,
  activeRowId,
  selectable,
  onSelectionChange,
  onRowClick,
}) => {
  const ids = new Set(group.rows.map((r) => r.id));
  return (
    <div
      data-testid={`reconciliation-review-rows-${group.key}`}
      className="px-2 py-1"
    >
      <V2StandardTable
        tableId="reconciliation-review-rows"
        mode="client"
        columns={columns}
        items={group.rows}
        getRowKey={(r) => r.id}
        hideToolbar
        hidePagination
        initialQuery={{ pageSize: 1000 }}
        enableRowSelection={selectable}
        selectedKeys={selectedRows.filter((id) => ids.has(id))}
        onSelectionChange={(keys) => onSelectionChange(group, keys)}
        onRowClick={onRowClick}
        getRowClassName={(r) => reviewRowClassName(r, activeRowId)}
      />
    </div>
  );
};
