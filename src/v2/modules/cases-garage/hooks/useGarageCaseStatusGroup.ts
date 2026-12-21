import * as React from "react";
import {
  GarageCaseStatusGroup,
  parseGarageCaseStatusGroup,
} from "@/v2/core/cases-garage";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

export const GARAGE_CASES_TAB_KEY = "cases";
/** Tab phiếu đồng bộ từ TK2 KGara (KINDU-5733), URL `?tab=kgara-cn2`, khóa bảng `kgara-cn2.*`. */
export const GARAGE_KGARA_CN2_TAB_KEY = "kgara-cn2";

/**
 * Nhóm trạng thái đang chọn của một tab danh sách phiếu, lưu ở `?<tab>.status=`.
 * Khung cất mọi khóa `<tab>.*` khi sang tab khác, nên chỉ nhận URL khi đúng tab đó đang mở;
 * nếu không, bảng đang ẩn sẽ bị dựng lại và mất bộ lọc.
 */
export function useGarageCaseStatusGroup(
  tabKey: string = GARAGE_CASES_TAB_KEY,
) {
  const statusParam = `${tabKey}.status`;
  const pageParam = `${tabKey}.page`;
  const params = useV2SearchParams();
  const fromUrl =
    params.get("tab") === tabKey
      ? parseGarageCaseStatusGroup(params.get(statusParam))
      : null;
  const last = React.useRef(fromUrl ?? GarageCaseStatusGroup.ALL);
  if (fromUrl !== null) last.current = fromUrl;

  const setStatusGroup = React.useCallback(
    (value: string) => {
      const next = parseGarageCaseStatusGroup(value);
      updateV2SearchParams((search) => {
        if (next === GarageCaseStatusGroup.ALL) search.delete(statusParam);
        else search.set(statusParam, next);
        search.delete(pageParam);
      });
    },
    [statusParam, pageParam],
  );

  return { statusGroup: last.current, setStatusGroup };
}
