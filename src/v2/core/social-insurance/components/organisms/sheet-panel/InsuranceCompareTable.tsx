import * as React from "react";
import { payMoney, useOpenDetail } from "@/v2/core/payroll";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge, V2Text } from "@/v2/shared/components/atoms";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InsuranceRow } from "../../../domain/insurance.types";
import { useInsuranceText } from "../../../hooks/useInsuranceText";

const ERP = ["base", "employee", "employer", "total"] as const;
const C12 = ["c12Base", "c12Amount", "difference"] as const;
type MoneyKey = (typeof ERP)[number] | (typeof C12)[number];

export interface InsuranceCompareTableProps {
  rows: InsuranceRow[];
  /** Tháng đã nạp C12 thì mới có các cột so sánh. */
  compared: boolean;
  loading: boolean;
  onOpen: (row: InsuranceRow) => void;
}

/** Bảng đóng từng người, kèm số trên C12 và kết quả so. */
export function InsuranceCompareTable({
  rows,
  compared,
  loading,
  onOpen,
}: InsuranceCompareTableProps) {
  const s = useInsuranceText();
  const detail = useOpenDetail(onOpen);
  const columns = React.useMemo<V2Column<InsuranceRow>[]>(() => {
    const money = (key: MoneyKey): V2Column<InsuranceRow> => ({
      key,
      label: s(`fields.${key === "employee" ? "employeePart" : key}`),
      size: key === "employee" ? 210 : 170,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (row) => row[key] ?? 0,
      summary: { variant: "amount", accessor: (row) => row[key] ?? 0 },
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          className="tabular-nums"
          color={key === "difference" && row[key] ? "destructive" : "inherit"}
        >
          {row[key] === null ? "—" : payMoney(row[key])}
        </V2Text>
      ),
    });
    return [
      {
        key: "person",
        label: s("fields.employee"),
        size: 250,
        mobileSlot: "title",
        accessor: (row) => `${row.employeeCode ?? ""} ${row.fullName}`,
        cell: (row) => (
          <EmployeeLink
            employeeId={row.employeeId}
            text={[row.fullName, row.employeeCode].filter(Boolean).join(" · ")}
          />
        ),
      },
      ...(compared
        ? [
            {
              key: "status",
              label: s("fields.result"),
              size: 160,
              mobileSlot: "badge" as const,
              accessor: (row: InsuranceRow) => row.status,
              cell: ({ status }: InsuranceRow) =>
                status && (
                  <V2Badge
                    size="sm"
                    variant={status === "MATCH" ? "success" : "destructive"}
                  >
                    {s(`status.${status}`)}
                  </V2Badge>
                ),
            },
          ]
        : []),
      {
        key: "code",
        label: s("fields.code"),
        size: 140,
        mobileSlot: "meta",
        cell: (row) => row.code ?? "—",
      },
      ...ERP.map(money),
      ...(compared ? C12.map(money) : []),
      {
        key: "note",
        label: s("fields.note"),
        size: 240,
        mobileSlot: "meta",
        cell: (row) => row.note ?? "—",
      },
    ];
  }, [s, compared]);
  return (
    <V2StandardTable<InsuranceRow>
      tableId={compared ? "insurance-compare" : "insurance-sheet"}
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.key}
      {...detail}
      emptyLabel={s("sheet.empty")}
    />
  );
}
