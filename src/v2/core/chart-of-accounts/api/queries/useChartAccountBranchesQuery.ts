import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";

/** Chi nhánh để hiện tên trên tài khoản con. Khóa `branches-options` dùng chung cache với các module khác. */
export function useChartAccountBranchesQuery(enabled = true) {
  return useQuery({
    queryKey: ["branches-options"],
    queryFn: () => v2BranchOptionsApi.listBranchOptions(),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
