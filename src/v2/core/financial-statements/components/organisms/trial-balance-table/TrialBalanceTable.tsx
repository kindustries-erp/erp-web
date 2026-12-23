import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  type V2Column,
  type V2DrawerLinesColumn,
  V2DrawerLinesTable,
  V2StandardTable,
} from "@/v2/shared/components/organisms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatStatementAmount } from "../../../domain/financialStatements.format";
import type {
  TrialBalance,
  TrialBalanceAmounts,
  TrialBalanceChild,
  TrialBalanceLine,
} from "../../../domain/financialStatements.types";

const AMOUNT_KEYS: (keyof TrialBalanceAmounts)[] = [
  "openingDebit",
  "openingCredit",
  "debit",
  "credit",
  "closingDebit",
  "closingCredit",
];

export interface TrialBalanceTableProps {
  data: TrialBalance;
}

/** Bảng cân đối số phát sinh theo TK gốc; mở dòng TK đã tách để xem TK con (chi nhánh, sổ). */
export const TrialBalanceTable: React.FC<TrialBalanceTableProps> = ({
  data,
}) => {
  const { t } = useV2Translation();
  const c = (key: string) => t(`v2.financialStatements.table.${key}`);

  const columns = React.useMemo<V2Column<TrialBalanceLine>[]>(
    () => [
      {
        key: "accountCode",
        label: c("account"),
        size: 130,
        mobileSlot: "title",
        summary: { variant: "label", label: c("totals") },
        cell: (row) => (
          <V2Text
            className="font-mono"
            data-testid={`tb-row-${row.accountCode}`}
          >
            {row.accountCode}
          </V2Text>
        ),
      },
      {
        key: "accountName",
        label: c("accountName"),
        size: 240,
        mobileSlot: "subtitle",
        cell: (row) => row.accountName,
      },
      ...AMOUNT_KEYS.map<V2Column<TrialBalanceLine>>((k) => ({
        key: k,
        label: c(k),
        size: 150,
        align: TableColumnAlign.RIGHT,
        summary: { variant: "amount", total: data.totals[k] },
        cell: (row) => formatStatementAmount(row[k]),
      })),
    ],
    [data.totals, t],
  );

  const childColumns: V2DrawerLinesColumn[] = [
    { id: "accountCode", header: c("account"), width: 130 },
    { id: "accountName", header: c("accountName"), grow: true, minWidth: 200 },
    ...AMOUNT_KEYS.map<V2DrawerLinesColumn>((k) => ({
      id: k,
      header: c(k),
      width: 130,
      align: "right",
    })),
  ];

  const renderChildCell = (
    col: V2DrawerLinesColumn,
    row: TrialBalanceChild,
  ) => {
    if (col.id === "accountCode")
      return (
        <V2Text
          className="font-mono"
          data-testid={`tb-child-${row.accountCode}`}
        >
          {row.accountCode}
        </V2Text>
      );
    if (col.id === "accountName") return row.accountName;
    return formatStatementAmount(row[col.id as keyof TrialBalanceAmounts]);
  };

  return (
    <V2StandardTable<TrialBalanceLine>
      tableId="financial-statements-trial-balance"
      mode="client"
      columns={columns}
      items={data.lines}
      getRowKey={(row) => row.accountCode}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={t("v2.financialStatements.empty")}
      canExpandRow={(row) => row.children.length > 0}
      renderExpandedRow={(row) => (
        <V2DrawerLinesTable<TrialBalanceChild>
          ariaLabel={`${c("account")} ${row.accountCode}`}
          columns={childColumns}
          rows={row.children}
          getRowKey={(child) => child.accountId}
          renderCell={renderChildCell}
        />
      )}
    />
  );
};
TrialBalanceTable.displayName = "TrialBalanceTable";
