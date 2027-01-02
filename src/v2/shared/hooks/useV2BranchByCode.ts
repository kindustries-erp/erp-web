import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import { resolveV2PageBranchScope } from "@/v2/shared/utils/v2PageBranchScope";

/** Chi nhánh theo khóa nhóm đơn vị (`garage`) hoặc mã, dùng chung cache với `useV2PageBranchScope`. */
export function useV2BranchByCode(code: string) {
  const { data, isPending, error } = useQuery({
    queryKey: ["v2-branches", "scope-options"],
    queryFn: v2BranchOptionsApi.listBranchScopeOptions,
    staleTime: 5 * 60_000,
  });
  return {
    branch: resolveV2PageBranchScope(data ?? [], code),
    isPending,
    error,
  };
}
