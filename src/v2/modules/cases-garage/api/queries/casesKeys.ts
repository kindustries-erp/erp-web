import type { CaseListParams } from "../../domain/caseQuery.type";

/** Khóa React Query của phiếu dịch vụ; mọi khóa bắt đầu bằng `cases-garage`. */
export const casesKeys = {
  all: ["cases-garage"] as const,
  lists: () => [...casesKeys.all, "list"] as const,
  list: (params: CaseListParams, branchId?: string) =>
    [...casesKeys.lists(), params, branchId ?? null] as const,
  /** Gốc dữ liệu của một phiếu; phiếu và tài nguyên con nằm dưới khóa này. */
  detail: (id: string) => [...casesKeys.all, "detail", id] as const,
  detailResource: (id: string, resource: string) =>
    [...casesKeys.detail(id), resource] as const,
  configOptions: () => [...casesKeys.all, "config-options"] as const,
  advisors: (search: string) =>
    [...casesKeys.all, "advisors", search.trim()] as const,
};
