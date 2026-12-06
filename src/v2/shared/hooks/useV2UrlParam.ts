import * as React from "react";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useV2SearchParams } from "./useV2SearchParams";

/**
 * Một tham số query làm state: đọc từ URL, ghi bằng replaceState.
 * Shell lưu và khôi phục URL của từng tab đang mở, nên state nằm ở đây sống qua việc
 * rời trang rồi quay lại (useState thì mất vì trang bị unmount). Rỗng hoặc `null` thì xóa khóa.
 */
export function useV2UrlParam(
  name: string,
): [string | null, (next: string | null) => void] {
  const value = useV2SearchParams().get(name);
  const set = React.useCallback(
    (next: string | null) =>
      updateV2SearchParams((search) => {
        if (next === null || next === "") search.delete(name);
        else search.set(name, next);
      }),
    [name],
  );
  return [value, set];
}
