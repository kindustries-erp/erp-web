import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";

/** Khóa `branches-options` trùng các module khác để chia sẻ cache danh sách chi nhánh. */
export const useCashflowBranchOptionsQuery = () =>
  useQuery({
    queryKey: ["branches-options"],
    queryFn: () => v2BranchOptionsApi.listBranchOptions(),
    staleTime: 5 * 60 * 1000,
  });
