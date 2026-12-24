import {
  resolveV2ActiveNavId,
  type V2NavItem,
} from "@/v2/shared/types/v2-nav.type";
import { useV2UrlParam } from "./useV2UrlParam";

/**
 * Mục menu đang chọn của shell. Trang dùng chung mở trong nhóm đơn vị (`?branch=`)
 * thì đánh dấu mục của nhóm đó thay vì mục của kế toán tổng.
 */
export function useV2ActiveNavId(
  sections: readonly { items: readonly V2NavItem[] }[],
  page: string,
): string {
  const [branchParam] = useV2UrlParam("branch");
  return resolveV2ActiveNavId(sections, page, branchParam);
}
