import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cashflowManagementApi } from "../cashflowManagementApi";
import { cashflowManagementKeys } from "./cashflowManagementKeys";

/** Báo cáo B03 của một năm; đổi năm vẫn giữ bảng cũ tới khi có số mới. */
export const useCashflowB03Query = (year: number, branchId: string | null) =>
  useQuery({
    queryKey: cashflowManagementKeys.b03(year, branchId),
    queryFn: () => cashflowManagementApi.b03Report(year, branchId),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
