import * as React from "react";
import type { Table } from "@tanstack/react-table";
import { useV2PinnedFilters } from "../filterpanel/V2StandardTable.pinnedfilters.hook";
import type { useV2TableController } from "../hooks/V2StandardTable.controller.hook";
import { useV2FilterPresets } from "../hooks/V2StandardTable.filterpresets.hook";
import type { V2ColumnPreferencesApi } from "../hooks/V2StandardTable.preferences.hook";
import {
  useV2ViewPresets,
  type V2ViewPresetsApi,
} from "../hooks/V2StandardTable.views.hook";
import { useV2LeadInfo } from "../leadinfo/V2StandardTable.leadinfo.hook";
import {
  getLeadInfoThreshold,
  useV2LeadInfoScroll,
} from "../leadinfo/V2StandardTable.leadinfo.scroll.hook";
import type { V2TableToolbarConfig } from "../toolbar/V2StandardTable.toolbar.type";
import type { V2StandardTableProps } from "../V2StandardTable.type";

type Controller<T> = ReturnType<typeof useV2TableController<T>>;

interface UseV2DesktopViewsParams<T> extends Pick<
  Controller<T>,
  "state" | "view" | "fetchOptionsForKey"
> {
  props: V2StandardTableProps<T>;
  prefs: V2ColumnPreferencesApi;
  toolbarConfig?: V2TableToolbarConfig;
  table: Table<T>;
  scrollRef: React.RefObject<HTMLDivElement>;
}

/** Mọi thứ lưu theo người dùng của bảng desktop: chế độ xem, bộ lọc ghim, bộ lọc đã lưu, khối nổi bên trái */
export function useV2DesktopViews<T>({
  props,
  prefs,
  toolbarConfig,
  state,
  view,
  fetchOptionsForKey,
  table,
  scrollRef,
}: UseV2DesktopViewsParams<T>) {
  const { tableId, columns } = props;
  const views = useV2ViewPresets({
    tableId,
    viewModes: toolbarConfig?.viewModes,
    filterGroup: toolbarConfig?.filterGroup,
    prefs,
    storage: props.viewPresetStorage,
  });
  const editorColumns = React.useMemo(
    () =>
      columns
        .filter((c) => Boolean(c.filter && view.fetchOptionsFor(c)))
        .map((c) => ({
          key: c.key,
          label: c.label,
          filter: c.filter,
          align: c.align,
        })),
    [columns, view.fetchOptionsFor],
  );
  const pinnedFilters = useV2PinnedFilters({
    config: toolbarConfig?.filterPanel,
    columns: editorColumns,
    views,
    dateRanges: state.query.dateRanges,
  });
  const filterPresets = useV2FilterPresets({
    tableId,
    presets: views.customFilters,
    setPresets: views.setCustomFilters,
    filterGroup: toolbarConfig?.filterGroup,
    query: state.query,
    applyQuery: state.applyQuery,
    editorSource: {
      tableId,
      columns: editorColumns,
      fetchOptionsForKey,
      filtersStrForQuery: view.filtersStrForQuery,
      tableQuery: state.query,
    },
  });
  const viewPresets: V2ViewPresetsApi = { ...views, filterPresets };

  const leadInfo = useV2LeadInfo({ config: props.leadInfo, views });
  useV2LeadInfoScroll(
    scrollRef,
    getLeadInfoThreshold(
      table
        .getVisibleLeafColumns()
        .map((column) => ({ key: column.id, size: column.getSize() })),
      leadInfo.selectedKeys,
    ),
  );

  return { views, pinnedFilters, filterPresets, viewPresets, leadInfo };
}
