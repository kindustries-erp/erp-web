import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";

/** Chi nhánh mặc định để điền sẵn form garage; tải lỗi thì form để trống và server tự điền khi lưu. */
export function useV2GarageDefaultBranchQuery(enabled = true) {
  return useQuery({
    queryKey: ["v2-branches", "garage-default"],
    queryFn: v2BranchOptionsApi.garageDefault,
    staleTime: 5 * 60_000,
    enabled,
  });
}
