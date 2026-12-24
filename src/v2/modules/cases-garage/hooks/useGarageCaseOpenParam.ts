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
/** Mở phiếu để in Lợi nhuận dự kiến khi còn thiếu giá vốn. */
const PROFIT_MODE = "profit";
/** `open=new`: form tạo phiếu; kèm `fromReception=<id>` khi điền sẵn từ phiếu tiếp nhận. */
const NEW = "new";
const FROM_RECEPTION = "fromReception";
/** `open=new&cloneFrom=<id>`: form tạo phiếu điền sẵn từ phiếu có sẵn (nhân bản). */
const CLONE_FROM = "cloneFrom";

export interface GarageCaseOpenOptions {
  tab?: GarageCaseDrawerTab;
  /** Mở ở chế độ sửa. */
  edit?: boolean;
  /** Mở để in Lợi nhuận dự kiến: thiếu giá vốn thì hiện modal nhập. */
  profit?: boolean;
}

/**
 * Phiếu đang mở nằm trên URL (`?open=<id>`; thêm `openTab=financials`, `openMode=edit` khi cần).
 * `?open=new` là form tạo phiếu (`creating`), `fromReception` là phiếu tiếp nhận để điền sẵn,
 * `cloneFrom` là phiếu dịch vụ được nhân bản.
 * Mở bằng push để nút Back đóng lại; đóng bằng replace để không thêm lịch sử.
 */
export function useGarageCaseOpenParam() {
  const params = useV2SearchParams();
  const rawOpen = params.get(OPEN);
  const creating = rawOpen === NEW;
  const openId = creating ? null : rawOpen;
  const fromReception = creating ? params.get(FROM_RECEPTION) : null;
  const cloneFrom = creating && !fromReception ? params.get(CLONE_FROM) : null;
  const openTab =
    params.get(OPEN_TAB) === GarageCaseDrawerTab.FINANCIALS
      ? GarageCaseDrawerTab.FINANCIALS
      : GarageCaseDrawerTab.DETAIL;

  const openEdit = params.get(OPEN_MODE) === EDIT_MODE;
  const openProfit = params.get(OPEN_MODE) === PROFIT_MODE;

  const open = React.useCallback(
    (id: string, { tab, edit, profit }: GarageCaseOpenOptions = {}) =>
      updateV2SearchParams((search) => {
        search.set(OPEN, id);
        search.delete(FROM_RECEPTION);
        search.delete(CLONE_FROM);
        if (tab === GarageCaseDrawerTab.FINANCIALS) search.set(OPEN_TAB, tab);
        else search.delete(OPEN_TAB);
        if (profit) search.set(OPEN_MODE, PROFIT_MODE);
        else if (edit) search.set(OPEN_MODE, EDIT_MODE);
        else search.delete(OPEN_MODE);
      }, "push"),
    [],
  );

  /** Mở form tạo phiếu; có `receptionId` thì điền sẵn từ phiếu tiếp nhận và gắn khi lưu. */
  const openNew = React.useCallback(
    (receptionId?: string) =>
      updateV2SearchParams((search) => {
        search.set(OPEN, NEW);
        search.delete(OPEN_TAB);
        search.delete(OPEN_MODE);
        search.delete(CLONE_FROM);
        if (receptionId) search.set(FROM_RECEPTION, receptionId);
        else search.delete(FROM_RECEPTION);
      }, "push"),
    [],
  );

  /** Nhân bản: mở form tạo phiếu điền sẵn từ phiếu `caseId`; chỉ ghi khi bấm Lưu. */
  const openClone = React.useCallback(
    (caseId: string) =>
      updateV2SearchParams((search) => {
        search.set(OPEN, NEW);
        search.set(CLONE_FROM, caseId);
        search.delete(FROM_RECEPTION);
        search.delete(OPEN_TAB);
        search.delete(OPEN_MODE);
      }, "push"),
    [],
  );

  const close = React.useCallback(
    () =>
      updateV2SearchParams((search) => {
        search.delete(OPEN);
        search.delete(FROM_RECEPTION);
        search.delete(CLONE_FROM);
        search.delete(OPEN_TAB);
        search.delete(OPEN_MODE);
      }),
    [],
  );

  /** `openMode` chỉ dùng một lần: bỏ khỏi URL sau khi đã mở form. */
  const consumeEdit = React.useCallback(
    () => updateV2SearchParams((search) => search.delete(OPEN_MODE)),
    [],
  );

  return {
    openId,
    openTab,
    openEdit,
    openProfit,
    creating,
    fromReception,
    cloneFrom,
    open,
    openNew,
    openClone,
    close,
    consumeEdit,
  };
}
