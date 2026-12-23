import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  CashflowManagementListFilter,
  CashflowSourceType,
} from "../dtos/cashflowManagement.dto";

const ROOT = ["v2", "cashflow-vouchers-management"] as const;

/** Khóa cache của trang sao kê / sổ quỹ V2. */
export const cashflowManagementKeys = {
  all: ROOT,
  lists: () => [...ROOT, "list"] as const,
  list: (query: V2TableQuery, filter: CashflowManagementListFilter) =>
    [...ROOT, "list", query, filter] as const,
  detail: (id: string) => [...ROOT, "detail", id] as const,
  suggestions: (id: string, search = "") =>
    [...ROOT, "detail", id, "suggestions", search] as const,
  netoff: (id: string) => [...ROOT, "detail", id, "netoff"] as const,
  netoffPartner: (id: string) =>
    [...ROOT, "detail", id, "netoff-partner"] as const,
  netoffHistory: (id: string) =>
    [...ROOT, "detail", id, "netoff-history"] as const,
  netoffSuggestions: (id: string, search: string) =>
    [...ROOT, "detail", id, "netoff-suggestions", search] as const,
  reconciliation: (sourceType: CashflowSourceType) =>
    [...ROOT, "reconciliation", sourceType] as const,
  accounts: (sourceType: CashflowSourceType) =>
    [...ROOT, "accounts", sourceType] as const,
  accountRows: (sourceType: CashflowSourceType) =>
    [...ROOT, "account-rows", sourceType] as const,
  importBatches: (
    sourceType: CashflowSourceType,
    accountId: string,
    page: number,
    pageSize: number,
  ) =>
    [...ROOT, "import-batches", sourceType, accountId, page, pageSize] as const,
  statementGaps: (sourceType: CashflowSourceType, accountId: string) =>
    [...ROOT, "statement-gaps", sourceType, accountId] as const,
  stats: () => [...ROOT, "stats"] as const,
  b03: (year: number, branchId: string | null) =>
    [...ROOT, "b03", year, branchId] as const,
};
