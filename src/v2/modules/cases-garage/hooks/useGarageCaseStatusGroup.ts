import * as React from "react";
import {
  GarageCaseStatusGroup,
  parseGarageCaseStatusGroup,
} from "@/v2/core/cases-garage";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

export const GARAGE_CASES_TAB_KEY = "cases";
const STATUS_PARAM = `${GARAGE_CASES_TAB_KEY}.status`;
const PAGE_PARAM = `${GARAGE_CASES_TAB_KEY}.page`;

/**
 * Nhóm trạng thái đang chọn, lưu ở `?cases.status=`.
 * Khung cất mọi khóa `cases.*` khi sang tab khác, nên chỉ nhận URL khi tab Phiếu dịch vụ đang mở;
 * nếu không, bảng đang ẩn sẽ bị dựng lại và mất bộ lọc.
 */
export function useGarageCaseStatusGroup() {
  const params = useV2SearchParams();
  const fromUrl =
    params.get("tab") === GARAGE_CASES_TAB_KEY
      ? parseGarageCaseStatusGroup(params.get(STATUS_PARAM))
      : null;
  const last = React.useRef(fromUrl ?? GarageCaseStatusGroup.ALL);
  if (fromUrl !== null) last.current = fromUrl;

  const setStatusGroup = React.useCallback((value: string) => {
    const next = parseGarageCaseStatusGroup(value);
    updateV2SearchParams((search) => {
      if (next === GarageCaseStatusGroup.ALL) search.delete(STATUS_PARAM);
      else search.set(STATUS_PARAM, next);
      search.delete(PAGE_PARAM);
    });
  }, []);

  return { statusGroup: last.current, setStatusGroup };
}
