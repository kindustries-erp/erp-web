import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { GarageCashflowListFilter } from "../dtos/garageCashflow.dto";
import type {
  GarageStatementCandidatesQuery,
  GarageStatementVoucherRef,
} from "../dtos/garageCashflowStatement.dto";

const ROOT = ["v2", "cashflow-vouchers-garage"] as const;

/** Khóa cache của trang thu chi garage V2. */
export const garageCashflowKeys = {
  all: ROOT,
  lists: () => [...ROOT, "list"] as const,
  list: (query: V2TableQuery, filter: GarageCashflowListFilter) =>
    [...ROOT, "list", query, filter] as const,
  dashboard: (dateFrom?: string, dateTo?: string) =>
    [...ROOT, "dashboard", dateFrom ?? "", dateTo ?? ""] as const,
  stats: (dateFrom?: string, dateTo?: string) =>
    [...ROOT, "stats", dateFrom ?? "", dateTo ?? ""] as const,
  detail: (id: string) => [...ROOT, "detail", id] as const,
  allocations: (id: string) => [...ROOT, "detail", id, "allocations"] as const,
  caseDebtLines: (caseId: string, voucherId?: string) =>
    [...ROOT, "case-debt-lines", caseId, voucherId ?? ""] as const,
  statementLink: (id: string) => [...ROOT, "detail", id, "statement"] as const,
  statementCandidates: (
    voucher: GarageStatementVoucherRef,
    query: GarageStatementCandidatesQuery,
  ) => [...ROOT, "detail", voucher, "statement-candidates", query] as const,
  companyAccounts: () => [...ROOT, "company-accounts"] as const,
  partners: (search: string) => [...ROOT, "partners", search] as const,
};

/** Chạy thử hủy phiếu, gỡ sao kê. Gốc riêng để ghi xong không chạy thử lại lệnh vừa làm. */
export const garageVoucherImpactKey = (kind: "cancel" | "unlink", id: string) =>
  ["v2", "cashflow-vouchers-garage-impact", kind, id] as const;

/**
 * Ghi phiếu làm đổi công nợ và tab thu chi của phiếu dịch vụ: các trang đó dùng gốc khóa riêng
 * (`["v2","debts-garage"]`, `["cases-garage"]`), làm mới theo gốc để không import chéo module.
 */
export const GARAGE_CASHFLOW_RELATED_ROOTS = [
  ["v2", "debts-garage"],
  ["cases-garage"],
] as const;

/** Ghi phiếu còn gắn, gỡ, cấn dòng sao kê: drawer dòng sao kê và sơ đồ chứng từ cũng đổi. */
export const GARAGE_CASHFLOW_STATEMENT_ROOTS = [
  ["v2", "cashflow-vouchers-management"],
  v2TraceabilityKeys.all,
] as const;
