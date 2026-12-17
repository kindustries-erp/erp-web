import * as React from "react";
import { useFilterTabPanels } from "./V2TableFilterDrawer.filters-tab";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import { V2FilterDrawerTab } from "./V2TableFilterDrawer.ui.hook";
import { useViewTabPanels } from "./V2TableFilterDrawer.views-tab";

export interface V2TableFilterDrawerBodyProps<
  T,
> extends V2TableFilterDrawerProps<T> {
  tab: V2FilterDrawerTab;
}

/** Nội dung 1 cột dùng cho mobile search/filter sheet. */
export function V2TableFilterDrawerBody<T>(
  props: V2TableFilterDrawerBodyProps<T>,
) {
  const filterPanels = useFilterTabPanels(props);
  const viewPanels = useViewTabPanels(props);
  const active =
    props.tab === V2FilterDrawerTab.COLUMN_VISIBILITY && props.columnToggle
      ? viewPanels
      : filterPanels;

  return (
    <div className="flex flex-col gap-4">
      {active.leftPanel}
      {active.rightPanel}
    </div>
  );
}
