import { useEffect, useState } from "react";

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
