import type { CaseListParams } from "../../domain/caseQuery.type";

/** Khóa React Query của phiếu dịch vụ; mọi khóa bắt đầu bằng `cases-garage`. */
export const casesKeys = {
  all: ["cases-garage"] as const,
  list: (params: CaseListParams, branchId?: string) =>
    [...casesKeys.all, "list", params, branchId ?? null] as const,
  configOptions: () => [...casesKeys.all, "config-options"] as const,
};
