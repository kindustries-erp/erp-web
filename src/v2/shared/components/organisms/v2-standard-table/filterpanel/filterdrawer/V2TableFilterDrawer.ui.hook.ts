import { useEffect, useRef, useState } from "react";
import {
  useV2TableState,
  type V2TableState,
} from "../../hooks/V2StandardTable.state.hook";
import { toPresetQuery } from "../../utils/v2FilterPresets";

export enum V2FilterDrawerTab {
  COLUMNS = "columns",
  COLUMN_VISIBILITY = "columnVisibility",
}

/** Tab đang chọn của drawer cài đặt bảng: Bộ lọc hoặc Chế độ xem. */
export function useV2FilterDrawerTab(
  hasColumnSettings = false,
  requestedTab?: V2FilterDrawerTab,
) {
  const [tab, setTab] = useState<V2FilterDrawerTab>(
    requestedTab ?? V2FilterDrawerTab.COLUMNS,
  );

  useEffect(() => {
    if (requestedTab) setTab(requestedTab);
  }, [requestedTab]);

  let activeTab = tab;
  if (tab === V2FilterDrawerTab.COLUMN_VISIBILITY && !hasColumnSettings) {
    activeTab = V2FilterDrawerTab.COLUMNS;
  }

  return { activeTab, setTab };
}

/**
 * Bản nháp điều kiện của drawer: nạp lại khi mở và khi điều kiện của bảng đổi trong lúc drawer đang mở
 * (chọn hoặc bỏ bộ lọc đã lưu), để bấm Áp dụng không ghi đè điều kiện cũ lên bảng.
 */
export function useV2FilterDrawerDraft(open: boolean, state: V2TableState) {
  const draft = useV2TableState({ initialQuery: state.query });
  const { applyQuery } = draft;
  const queryRef = useRef(state.query);
  queryRef.current = state.query;
  const conditions = JSON.stringify(toPresetQuery(state.query));

  useEffect(() => {
    if (open) applyQuery(queryRef.current);
  }, [open, conditions, applyQuery]);

  return draft;
}
