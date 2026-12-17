import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  OperatingExpenseFormValue,
  OperatingExpenseRecord,
  OpexApplyRecurringResult,
  OpexBranchRef,
  OpexCostGroup,
  OpexRecurrenceScope,
} from "../domain/types/operatingExpense.types";

/** Bộ lọc ngoài bảng (tab nhóm chi phí, khoảng kỳ `YYYY-MM`). */
export interface OperatingExpenseListFilter {
  costGroup?: OpexCostGroup;
  periodFrom?: string;
  periodTo?: string;
}

export interface OperatingExpenseListResult {
  items: OperatingExpenseRecord[];
  total: number;
  summaries?: Record<string, V2SummaryMetric | null>;
}

/**
 * Hợp đồng API của họ operating-expenses. Mỗi module cung cấp một đối tượng đúng hợp đồng này
 * (endpoint riêng); lõi chỉ gọi qua interface.
 */
export interface OperatingExpenseApi {
  list: (
    query: V2TableQuery,
    filter?: OperatingExpenseListFilter,
  ) => Promise<OperatingExpenseListResult>;
  options: (params: V2FetchOptionsParams) => Promise<V2FetchOptionsResult>;
  get: (id: string) => Promise<OperatingExpenseRecord>;
  create: (form: OperatingExpenseFormValue) => Promise<OperatingExpenseRecord>;
  update: (
    id: string,
    form: OperatingExpenseFormValue,
  ) => Promise<OperatingExpenseRecord>;
  applyRecurring: (
    id: string,
    scope: OpexRecurrenceScope,
    form: OperatingExpenseFormValue,
  ) => Promise<OpexApplyRecurringResult>;
  remove: (id: string) => Promise<void>;
  /** Chi nhánh cho ô chọn */
  listBranches: () => Promise<OpexBranchRef[]>;
}
