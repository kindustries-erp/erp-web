import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  DebtDirection,
  DebtGroupBy,
  DebtListScope,
  DebtGroupCaseRow,
  DebtGroupCasesExtra,
  DebtGroupRow,
} from "../domain/types/debtGroup.types";
import type {
  DebtAnalytics,
  DebtExcessCaseRow,
  DebtExcessKind,
  DebtExcessSummary,
  DebtHorizon,
  DebtHorizonCaseRow,
  DebtHorizonSummary,
} from "../domain/types/debtAnalytics.types";

/** Bộ lọc ngoài bảng: cách gộp và phạm vi (còn nợ hay tất cả). Chi nhánh do header phiên quyết định. */
export interface DebtListFilter {
  groupBy: DebtGroupBy;
  scope?: DebtListScope;
}

type Summaries = Record<string, V2SummaryMetric | null>;

export interface DebtGroupListResult {
  items: DebtGroupRow[];
  total: number;
  summaries?: Summaries;
}

export interface DebtGroupCasesResult {
  items: DebtGroupCaseRow[];
  total: number;
  summaries?: Summaries;
  /** `null` khi nhóm không có nợ ở chiều này (API trả 404) */
  extra: DebtGroupCasesExtra | null;
}

export interface DebtHorizonCasesResult {
  items: DebtHorizonCaseRow[];
  total: number;
  summary: DebtHorizonSummary;
}

export interface DebtExcessCasesResult {
  items: DebtExcessCaseRow[];
  total: number;
  summary: DebtExcessSummary;
}

/**
 * Hợp đồng API của họ debts (chỉ đọc). Mỗi module cung cấp đối tượng đúng hợp đồng này
 * với endpoint riêng; lõi chỉ gọi qua interface.
 */
export interface DebtGroupApi {
  list: (
    direction: DebtDirection,
    query: V2TableQuery,
    filter: DebtListFilter,
  ) => Promise<DebtGroupListResult>;
  options: (
    direction: DebtDirection,
    params: V2FetchOptionsParams,
    filter: DebtListFilter,
  ) => Promise<V2FetchOptionsResult>;
  /** Phiếu trong một nhóm + dòng nhóm + bảng phụ. */
  cases: (
    direction: DebtDirection,
    groupKey: string,
    query: V2TableQuery,
    filter: DebtListFilter,
  ) => Promise<DebtGroupCasesResult>;
  analytics: (groupBy: DebtGroupBy) => Promise<DebtAnalytics>;
  horizonCases: (
    horizon: DebtHorizon,
    query: V2TableQuery,
    groupBy: DebtGroupBy,
  ) => Promise<DebtHorizonCasesResult>;
  /** Phiếu thu dư, chi dư hoặc chi vượt phần NCC. */
  excessCases: (
    kind: DebtExcessKind,
    query: V2TableQuery,
  ) => Promise<DebtExcessCasesResult>;
}
