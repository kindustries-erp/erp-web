import * as React from "react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatDays } from "../../../domain/attendance.rules";
import type { AttendanceBranchRow } from "../../../domain/attendance.types";
import { useAttendanceText } from "../../../hooks/useAttendanceText";

const NUMBERS = [
  "employeeCount",
  "work",
  "unpaid",
  "overtime",
  "missing",
] as const;

export interface AttendanceBranchTableProps {
  rows: AttendanceBranchRow[];
  loading: boolean;
  onOpen: (branchId: string) => void;
}

/** Mỗi chi nhánh một dòng của tháng đang xem. */
export function AttendanceBranchTable({
  rows,
  loading,
  onOpen,
}: AttendanceBranchTableProps) {
  const a = useAttendanceText();
  const columns = React.useMemo<V2Column<AttendanceBranchRow>[]>(
    () => [
      {
        key: "branch",
        label: a("branch"),
        size: 220,
        mobileSlot: "title",
        cell: (row) => `${row.branch.code} · ${row.branch.name}`,
      },
      {
        key: "status",
        label: a("fields.status"),
        size: 120,
        mobileSlot: "badge",
        cell: (row) => (
          <V2Badge
            size="sm"
            variant={row.status === "LOCKED" ? "success" : "warning"}
          >
            {a(`status.${row.status}`)}
          </V2Badge>
        ),
      },
      ...NUMBERS.map<V2Column<AttendanceBranchRow>>((key) => ({
        key,
        label: a(`fields.${key}`),
        size: 130,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Text
            as="span"
            variant="body-sm"
            color="inherit"
            className="tabular-nums"
          >
            {formatDays(row[key])}
          </V2Text>
        ),
      })),
      {
        key: "action",
        label: a("fields.action"),
        size: 150,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Button
            size="sm"
            variant="outline"
            onClick={() => onOpen(row.branch.id)}
          >
            {a("overview.open")}
          </V2Button>
        ),
      },
    ],
    [a, onOpen],
  );
  return (
    <V2StandardTable<AttendanceBranchRow>
      tableId="attendance-branches"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.branch.id}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={a("overview.empty")}
    />
  );
}
