import * as React from "react";
import { payMoney } from "@/v2/core/payroll";
import { V2Badge, V2Button } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InsuranceBranchRow } from "../../../domain/insurance.types";
import { useInsuranceText } from "../../../hooks/useInsuranceText";

const COUNTS = ["people", "mismatches", "missingCodes"] as const;
const MONEY = ["base", "employee", "employer", "total", "c12Amount"] as const;
type NumberKey = (typeof COUNTS)[number] | (typeof MONEY)[number];
const LABEL: Partial<Record<NumberKey, string>> = { employee: "employeePart" };

export interface InsuranceBranchTableProps {
  rows: InsuranceBranchRow[];
  loading: boolean;
  onOpen: (branchId: string) => void;
}

/** Mỗi chi nhánh một dòng, hàng tổng cuối bảng là số của công ty. */
export function InsuranceBranchTable({
  rows,
  loading,
  onOpen,
}: InsuranceBranchTableProps) {
  const s = useInsuranceText();
  const columns = React.useMemo<V2Column<InsuranceBranchRow>[]>(() => {
    const numeric = (
      key: NumberKey,
      size: number,
      variant: "count" | "amount",
    ): V2Column<InsuranceBranchRow> => ({
      key,
      label: s(`fields.${LABEL[key] ?? key}`),
      size,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (row) => row[key] ?? 0,
      summary: { variant, accessor: (row) => row[key] ?? 0 },
      cell: (row) => (row[key] === null ? "—" : payMoney(row[key])),
    });
    const flag = (
      key: string,
      isOn: (row: InsuranceBranchRow) => boolean,
      on: string,
      off: string,
    ): V2Column<InsuranceBranchRow> => ({
      key,
      label: s(`fields.${key}`),
      size: 130,
      mobileSlot: "badge",
      accessor: isOn,
      cell: (row) => (
        <V2Badge size="sm" variant={isOn(row) ? "success" : "warning"}>
          {s(isOn(row) ? on : off)}
        </V2Badge>
      ),
    });
    return [
      {
        key: "branch",
        label: s("branch"),
        size: 200,
        mobileSlot: "title",
        cell: (row) => `${row.branch.code} · ${row.branch.name}`,
      },
      flag(
        "payroll",
        (row) => row.payrollLocked,
        "payroll.locked",
        "payroll.open",
      ),
      flag(
        "c12",
        (row) => Boolean(row.statement),
        "overview.uploaded",
        "overview.notUploaded",
      ),
      ...COUNTS.map((key) => numeric(key, 140, "count")),
      ...MONEY.map((key) => numeric(key, 180, "amount")),
      {
        key: "action",
        label: s("fields.action"),
        size: 150,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Button
            size="sm"
            variant="outline"
            onClick={() => onOpen(row.branch.id)}
          >
            {s("overview.open")}
          </V2Button>
        ),
      },
    ];
  }, [s, onOpen]);
  return (
    <V2StandardTable<InsuranceBranchRow>
      tableId="insurance-branches"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.branch.id}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={s("overview.empty")}
    />
  );
}
