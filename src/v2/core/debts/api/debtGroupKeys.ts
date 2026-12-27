import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { DebtListFilter } from "./debtGroupApi.type";
import type {
  DebtDirection,
  DebtGroupBy,
} from "../domain/types/debtGroup.types";
import type {
  DebtExcessKind,
  DebtHorizon,
} from "../domain/types/debtAnalytics.types";

/**
 * Khóa React Query của họ debts. `base` do module truyền vào để giữ cache riêng của module.
 * Sau khi tạo phiếu thu/chi, invalidate `all` để mọi số liệu tải lại.
 */
export const createDebtGroupKeys = (base: readonly string[]) => {
  const all = base;
  return {
    all,
    list: (
      direction: DebtDirection,
      query: V2TableQuery,
      filter: DebtListFilter,
    ) => [...all, "list", direction, filter, query] as const,
    cases: (
      direction: DebtDirection,
      groupKey: string,
      query: V2TableQuery,
      filter: DebtListFilter,
    ) => [...all, "cases", direction, groupKey, filter, query] as const,
    analytics: (groupBy: DebtGroupBy) =>
      [...all, "analytics", groupBy] as const,
    horizonCases: (
      horizon: DebtHorizon,
      query: V2TableQuery,
      groupBy: DebtGroupBy,
    ) => [...all, "horizon", horizon, groupBy, query] as const,
    excessCases: (kind: DebtExcessKind, query: V2TableQuery) =>
      [...all, "excess", kind, query] as const,
  };
};

export type DebtGroupKeys = ReturnType<typeof createDebtGroupKeys>;
