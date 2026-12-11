import { useEffect, useState } from "react";

export enum V2FilterDrawerTab {
  COLUMNS = "columns",
  PRESETS = "presets",
  COLUMN_VISIBILITY = "columnVisibility",
}

/** Tab đang chọn của drawer lọc & cài đặt bảng. */
export function useV2FilterDrawerTab(
  hasPresets: boolean,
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
  if (tab === V2FilterDrawerTab.PRESETS && !hasPresets) {
    activeTab = V2FilterDrawerTab.COLUMNS;
  } else if (
    tab === V2FilterDrawerTab.COLUMN_VISIBILITY &&
    !hasColumnSettings
  ) {
    activeTab = V2FilterDrawerTab.COLUMNS;
  }

  return { activeTab, setTab };
}
