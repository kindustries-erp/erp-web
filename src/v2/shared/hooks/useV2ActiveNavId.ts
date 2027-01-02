import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  resolveV2ActiveNavId,
  type V2NavItem,
} from "@/v2/shared/types/v2-nav.type";
import { useV2UrlParam } from "./useV2UrlParam";

/**
 * Mục menu đang chọn của shell. Trang dùng chung mở trong nhóm đơn vị (`?branch=`)
 * thì đánh dấu mục của nhóm đó thay vì mục của kế toán tổng. Danh sách chi nhánh dùng chung cache
 * với lớp khóa chi nhánh của trang, để link cũ ghi mã (`?branch=PQ01`) vẫn sáng đúng nhóm.
 */
export function useV2ActiveNavId(
  sections: readonly { items: readonly V2NavItem[] }[],
  page: string,
): string {
  const [branchParam] = useV2UrlParam("branch");
  const branches = useQuery({
    queryKey: ["v2-branches", "scope-options"],
    queryFn: v2BranchOptionsApi.listBranchScopeOptions,
    staleTime: 5 * 60_000,
    enabled: !!branchParam,
  });
  return resolveV2ActiveNavId(sections, page, branchParam, branches.data);
}
