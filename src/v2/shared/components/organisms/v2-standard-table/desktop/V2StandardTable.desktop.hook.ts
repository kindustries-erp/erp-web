import * as React from "react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import type { ColumnSizingState, Updater } from "@tanstack/react-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2TableColumns } from "../hooks/V2StandardTable.hook";
import { useV2RowExpansion } from "../hooks/V2StandardTable.expand.hook";
import { useV2TableController } from "../hooks/V2StandardTable.controller.hook";
import { useV2FilterPanelToolbar } from "../filterpanel/V2StandardTable.filterpanel.hook";
import { useV2PinnedFilters } from "../filterpanel/V2StandardTable.pinnedfilters.hook";
import { useV2DesktopDrawerRoutes } from "./V2StandardTable.desktop.drawer.hook";
import { useV2DesktopRowCallbacks } from "./V2StandardTable.desktop.callbacks.hook";
import { useV2DesktopToolbar } from "../toolbar/V2StandardTable.toolbar.hook";
import { useV2TableScroll } from "../hooks/V2StandardTable.scroll.hook";
import { useV2TableSummary } from "../summary/V2StandardTable.summary.hook";
import { useV2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import { useV2RowMenu } from "../hooks/V2StandardTable.menu.hook";
import { useV2ColumnPreferences } from "../hooks/V2StandardTable.preferences.hook";
import { useV2FilterPresets } from "../hooks/V2StandardTable.filterpresets.hook";
import {
  useV2ViewPresets,
  type V2ViewPresetsApi,
} from "../hooks/V2StandardTable.views.hook";
import { useV2SelectionSummaryModel } from "../hooks/V2StandardTable.selectionSummary";
import { useV2PublishSelectionSummary } from "../hooks/V2StandardTable.selectionSummaryPublish";
import type { V2StandardTableProps } from "../V2StandardTable.type";

/** Toàn bộ state và bảng TanStack của bản desktop; component chỉ lo JSX */
export function useV2DesktopTable<T>(props: V2StandardTableProps<T>) {
  const { tableId, columns, getRowKey, rowActions, loading = false } = props;
  const enableRowSelection = props.enableRowSelection ?? false;
  const { t } = useV2Translation();
  const { mode, state, columnsByKey, fetchOptionsForKey, view, selection } =
    useV2TableController(props);
  const {
    stableGetRowKey,
    stableOnRowClick,
    stableOnRowDoubleClick,
    onToggleRowSelect,
    clearSelection,
  } = useV2DesktopRowCallbacks({
    getRowKey,
    onRowClick: props.onRowClick,
    onRowDoubleClick: props.onRowDoubleClick,
    rows: view.rows,
    toggleKey: selection.toggleKey,
    onRowSelectionChange: selection.onRowSelectionChange,
  });
  const columnKeys = React.useMemo(() => columns.map((c) => c.key), [columns]);
  const prefs = useV2ColumnPreferences({
    tableId,
    columnKeys,
    // Hook so theo chuỗi khóa ghép, mảng mới mỗi lần render không làm tính lại.
    defaultHiddenKeys: columns.filter((c) => c.defaultHidden).map((c) => c.key),
    storage: props.preferencesStorage,
  });
  const expansion = useV2RowExpansion({
    expandedRowKeys: props.expandedRowKeys,
    onExpandedRowsChange: props.onExpandedRowsChange,
  });
  const { columnDefs, columnOrder, columnVisibility } = useV2TableColumns({
    columns,
    prefs,
    enableRowSelection,
    onToggleRowSelect,
    enableRowExpansion: Boolean(props.renderExpandedRow),
    canExpandRow: props.canExpandRow,
    expansion,
    startIndex: view.startIndex,
  });
  const filters = useV2HeaderFilters({
    tableId,
    columnsByKey,
    fetchOptionsForKey,
    filtersStrFor: view.filtersStrFor,
    tableSearch: state.query.search,
  });
  const scroll = useV2TableScroll(view.rows.length, loading, state.query.page);
  const summaryValues = useV2TableSummary({
    columns,
    mode,
    query: state.query,
    allRows: view.allRows,
    pageRows: view.rows,
    loading,
  });
  const hasSummary = columns.some((column) => column.summary);
  const selectionSummary = useV2SelectionSummaryModel({
    columns,
    items: view.rows,
    getRowKey: stableGetRowKey,
    selectedKeys: selection.keys,
    enableRowSelection,
    option: props.selectionSummary,
  });
  const selectionOwner = React.useId();
  useV2PublishSelectionSummary(selectionOwner, selectionSummary);
  const totalPages = Math.max(1, Math.ceil(view.total / state.query.pageSize));
  const { menu, menuRowKey, menuGroups } = useV2RowMenu(
    view.rows,
    stableGetRowKey,
    rowActions,
    {
      enableRowSelection,
      selectedCount: selection.selectedCount,
      bulkActions: props.toolbar?.bulkActions,
      onClearSelection: clearSelection,
    },
  );

  const table = useReactTable({
    data: view.rows,
    columns: columnDefs,
    getCoreRowModel: getCoreRowModel(),
    getRowId: stableGetRowKey,
    enableRowSelection,
    columnResizeMode: "onChange",
    state: {
      columnOrder,
      columnVisibility,
      columnSizing: prefs.sizing,
      rowSelection: selection.rowSelection,
    },
    onRowSelectionChange: selection.onRowSelectionChange,
    onColumnSizingChange: (updater: Updater<ColumnSizingState>) =>
      prefs.setSizing(
        typeof updater === "function" ? updater(prefs.sizing) : updater,
      ),
  });

  const layoutKey = React.useMemo(
    () =>
      [
        columnOrder.join(),
        JSON.stringify(columnVisibility),
        JSON.stringify(prefs.sizing),
      ].join("|"),
    [columnOrder, columnVisibility, prefs.sizing],
  );
  const { panel, toolbarConfig } = useV2FilterPanelToolbar({
    toolbar: props.toolbar,
    columns,
    filters,
    canFilter: (c) => Boolean(c.filter && view.fetchOptionsFor(c)),
    committedSearchOf: (key) => state.query.columnSearch[key] ?? "",
    orderedKeys: prefs.orderedKeys,
  });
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
  const { isFullscreen, toolbarProps } = useV2DesktopToolbar(
    prefs,
    columnsByKey,
    toolbarConfig,
    clearSelection,
    viewPresets,
    props.enableColumnVisibility,
  );
  const hasTableSettings = Boolean(
    toolbarConfig?.tableSettings && toolbarProps.columnToggle,
  );
  const {
    resolvedToolbarProps,
    requestedTab,
    inlineCreateMode,
    setInlineCreateMode,
  } = useV2DesktopDrawerRoutes(
    panel,
    toolbarProps,
    viewPresets,
    hasTableSettings,
  );

  return {
    columns,
    rowActions,
    onRowClick: stableOnRowClick,
    onRowDoubleClick: stableOnRowDoubleClick,
    state,
    selection,
    onToggleRowSelect,
    expansion,
    view,
    scroll,
    table,
    columnsByKey,
    filters,
    orderedKeys: prefs.orderedKeys,
    onReorderColumns: prefs.setOrder,
    onToggleColumn: prefs.toggleColumn,
    layoutKey,
    menuRowKey,
    menu,
    menuGroups,
    summaryValues,
    hasSummary,
    totalPages,
    panel,
    views,
    filterPresets,
    pinnedFilters,
    toolbarProps: resolvedToolbarProps,
    requestedTab,
    inlineCreateMode,
    setInlineCreateMode,
    hasTableSettings,
    isFullscreen,
    emptyLabel: props.emptyLabel ?? t("v2.table.empty", "Không có dữ liệu"),
    loadingLabel: t("v2.table.loading", "Đang tải dữ liệu..."),
  };
}
