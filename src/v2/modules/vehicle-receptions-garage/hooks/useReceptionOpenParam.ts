import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const PARAM = "reception";
export const NEW_RECEPTION = "new";

/**
 * Phiếu tiếp nhận đang mở nằm trên URL (`?reception=<id>` hoặc `new`).
 * Mở bằng push để nút Back đóng lại; đóng bằng replace.
 */
export function useReceptionOpenParam() {
  const params = useV2SearchParams();
  const value = params.get(PARAM);

  const open = React.useCallback(
    (id: string) =>
      updateV2SearchParams((search) => search.set(PARAM, id), "push"),
    [],
  );
  /** Sau khi tạo xong: thay `new` bằng id thật, không thêm lịch sử. */
  const replace = React.useCallback(
    (id: string) => updateV2SearchParams((search) => search.set(PARAM, id)),
    [],
  );
  const close = React.useCallback(
    () => updateV2SearchParams((search) => search.delete(PARAM)),
    [],
  );

  return {
    openValue: value,
    isNew: value === NEW_RECEPTION,
    openId: value && value !== NEW_RECEPTION ? value : null,
    open,
    openNew: React.useCallback(() => open(NEW_RECEPTION), [open]),
    replace,
    close,
  };
}
