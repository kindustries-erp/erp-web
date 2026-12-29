import {
  debtGroupByOf,
  type DebtDirection,
  type DebtGroupBy,
  type DebtListFilter,
} from "@/v2/core/debts";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toDebtFilterParams } from "../../api/debtsGarageApi";
import type {
  DebtsGarageExportKind,
  DebtsGarageExportQuery,
} from "../../api/debtsGarageExportApi";

/** File xuất mặc định theo tab đang mở: Tổng quan xuất cả hai sheet. */
export const DEBT_EXPORT_KIND_BY_TAB: Record<string, DebtsGarageExportKind> = {
  "debts-overview": "all",
  receivable: "customers",
  payable: "suppliers",
};

export const DEBT_EXPORT_DIRECTIONS: Record<
  DebtsGarageExportKind,
  DebtDirection[]
> = {
  customers: ["RECEIVABLE"],
  suppliers: ["PAYABLE"],
  all: ["RECEIVABLE", "PAYABLE"],
};

export const DEBT_EXPORT_FILE_NAMES: Record<DebtsGarageExportKind, string> = {
  customers: "Cong_no_phai_thu_garage.xlsx",
  suppliers: "Cong_no_phai_tra_garage.xlsx",
  all: "Cong_no_garage.xlsx",
};

/** Số điều kiện lọc cột đang bật trên bảng. */
export const debtExportFilterCount = (query: V2TableQuery | null) =>
  Object.keys(query?.columnFilters ?? {}).length +
  Object.keys(query?.columnSearch ?? {}).length +
  Object.keys(query?.dateRanges ?? {}).length;

const drop = (record: Record<string, string | undefined>) =>
  Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== undefined && v !== ""),
  ) as DebtsGarageExportQuery;

/**
 * Body bắt đầu job. Một chiều: giữ nguyên bộ lọc bảng của chiều đó (từ khóa, lọc cột, sắp xếp).
 * Cả hai: hai bảng có cột khác nhau nên chỉ giữ cách gộp và phạm vi.
 */
export function buildDebtExportPayload(
  kind: DebtsGarageExportKind,
  filter: DebtListFilter,
  queries: Partial<Record<DebtDirection, V2TableQuery>>,
): DebtsGarageExportQuery {
  const base = { groupBy: filter.groupBy, scope: filter.scope };
  if (kind === "all") return drop(base);
  const [direction] = DEBT_EXPORT_DIRECTIONS[kind];
  const query = queries[direction];
  const groupBy = debtGroupByOf(direction, filter.groupBy);
  return drop(
    query
      ? { ...toDebtFilterParams(query, { ...filter, groupBy }) }
      : { ...base, groupBy },
  );
}

/** Cột trong file theo chiều và cách gộp (khớp `debt-export.columns.ts` bên API). */
export function debtExportColumnKeys(
  direction: DebtDirection,
  selected: DebtGroupBy,
): string[] {
  const groupBy = debtGroupByOf(direction, selected);
  const parts =
    direction === "RECEIVABLE"
      ? ["parties.CUSTOMER", "parties.INSURER"]
      : ["parties.SUPPLIER", "parties.COMMISSION_BROKER"];
  // Một tháng gồm nhiều xe, nhiều khách: file không có các cột mô tả.
  const context =
    groupBy === "month"
      ? []
      : [
          ...(groupBy === "vehicle" ? [] : ["fields.licensePlates"]),
          ...(groupBy === "customer" ? [] : ["fields.customerNames"]),
          "fields.partyNames",
          "fields.accountKey",
        ];
  return [
    groupBy === "vehicle" ? "fields.licensePlates" : `groupBy.${groupBy}`,
    ...context,
    "fields.caseCount",
    "fields.totalAmount",
    "fields.paidAmount",
    "fields.balanceAmount",
    ...parts,
    "aging.aging0_30",
    "aging.aging31_60",
    "aging.aging61_90",
    "aging.agingOver90",
    "fields.maxAgingDays",
    "fields.latestDate",
  ];
}
