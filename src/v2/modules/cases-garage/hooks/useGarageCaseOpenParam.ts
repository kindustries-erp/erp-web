import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

export enum GarageCaseDrawerTab {
  DETAIL = "detail",
  FINANCIALS = "financials",
}

const OPEN = "open";
const OPEN_TAB = "openTab";
const OPEN_MODE = "openMode";
const EDIT_MODE = "edit";

export interface GarageCaseOpenOptions {
  tab?: GarageCaseDrawerTab;
  /** Mở ở chế độ sửa. */
  edit?: boolean;
}

/**
 * Phiếu đang mở nằm trên URL (`?open=<id>`; thêm `openTab=financials`, `openMode=edit` khi cần).
 * Mở bằng push để nút Back đóng lại; đóng bằng replace để không thêm lịch sử.
 */
export function useGarageCaseOpenParam() {
  const params = useV2SearchParams();
  const openId = params.get(OPEN);
  const openTab =
    params.get(OPEN_TAB) === GarageCaseDrawerTab.FINANCIALS
      ? GarageCaseDrawerTab.FINANCIALS
      : GarageCaseDrawerTab.DETAIL;

  const openEdit = params.get(OPEN_MODE) === EDIT_MODE;

  const open = React.useCallback(
    (id: string, { tab, edit }: GarageCaseOpenOptions = {}) =>
      updateV2SearchParams((search) => {
        search.set(OPEN, id);
        if (tab === GarageCaseDrawerTab.FINANCIALS) search.set(OPEN_TAB, tab);
        else search.delete(OPEN_TAB);
        if (edit) search.set(OPEN_MODE, EDIT_MODE);
        else search.delete(OPEN_MODE);
      }, "push"),
    [],
  );

  const close = React.useCallback(
    () =>
      updateV2SearchParams((search) => {
        search.delete(OPEN);
        search.delete(OPEN_TAB);
        search.delete(OPEN_MODE);
      }),
    [],
  );

  /** `openMode=edit` chỉ dùng một lần: bỏ khỏi URL sau khi đã mở form. */
  const consumeEdit = React.useCallback(
    () => updateV2SearchParams((search) => search.delete(OPEN_MODE)),
    [],
  );

  return { openId, openTab, openEdit, open, close, consumeEdit };
}
