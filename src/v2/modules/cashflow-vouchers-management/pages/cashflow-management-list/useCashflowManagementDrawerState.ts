import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const OPEN = "open";

/** Dòng đang xem nằm trên URL (`?open=<id>`): tải lại vẫn mở đúng, Back đóng lại. */
export function useCashflowManagementDrawerState() {
  const openId = useV2SearchParams().get(OPEN);
  const openDetail = React.useCallback((id: string) => {
    updateV2SearchParams((search) => search.set(OPEN, id), "push");
  }, []);
  const closeDetail = React.useCallback(() => {
    updateV2SearchParams((search) => search.delete(OPEN));
  }, []);
  return { openId, openDetail, closeDetail };
}
