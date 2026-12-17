import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { OperatingExpenseListFilter } from "./operatingExpenseApi.type";

/**
 * Khóa React Query của họ operating-expenses. `base` do module truyền vào để giữ khóa cache riêng của module.
 */
export const createOperatingExpenseKeys = (base: readonly string[]) => {
  const all = base;
  return {
    all,
    lists: () => [...all, "list"] as const,
    list: (query: V2TableQuery, filter: OperatingExpenseListFilter = {}) =>
      [...all, "list", query, filter] as const,
    detail: (id: string) => [...all, "detail", id] as const,
  };
};

export type OperatingExpenseKeys = ReturnType<
  typeof createOperatingExpenseKeys
>;
