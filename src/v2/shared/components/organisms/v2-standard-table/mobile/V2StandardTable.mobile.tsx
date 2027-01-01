import * as React from "react";
import {
  V2TablePagination,
  V2TablePaginationVariant,
} from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2SelectionSummary } from "@/v2/shared/components/molecules/v2-selection-summary";
import { useV2SelectionSummaryModel } from "../hooks/V2StandardTable.selectionSummary";
import { cn } from "@/v2/shared/utils/cn";
import { useV2TableController } from "../hooks/V2StandardTable.controller.hook";
import { useV2RowExpansion } from "../hooks/V2StandardTable.expand.hook";
import { useV2ViewPresets } from "../hooks/V2StandardTable.views.hook";
import { resolveMobileSlots } from "./V2StandardTable.mobile-slots";
import { V2StandardTableMobileCard } from "./V2StandardTable.mobile-card";
import { V2StandardTableMobileToolbar } from "./V2StandardTable.mobile-toolbar";
import { V2TableSearchFilterSheet } from "./V2TableSearchFilterSheet";
import { V2TableEmptyNotice } from "../empty";
import { V2TableSkeletonCards } from "../skeleton";
import { useV2ToolbarPortal } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import { useV2FilterPanelToolbar } from "../filterpanel/V2StandardTable.filterpanel.hook";
import { useV2PinnedFilters } from "../filterpanel/V2StandardTable.pinnedfilters.hook";
import { V2TablePinnedFilters } from "../filterpanel/V2StandardTable.pinnedfilters";
import type { V2Column, V2StandardTableProps } from "../V2StandardTable.type";

export function V2StandardTableMobile<T>(props: V2StandardTableProps<T>) {
  const { columns, getRowKey, rowActions, loading = false } = props;
  const { t } = useV2Translation();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const { state, view, selection, columnsByKey, fetchOptionsForKey } =
    useV2TableController(props);
  const expansion = useV2RowExpansion({
    expandedRowKeys: props.expandedRowKeys,
    onExpandedRowsChange: props.onExpandedRowsChange,
  });
  const filters = useV2HeaderFilters({
    tableId: props.tableId,
    columnsByKey,
    fetchOptionsForKey,
    filtersStrFor: view.filtersStrFor,
    tableSearch: state.query.search,
  });
  const canFilter = (column: V2Column<T>) =>
    Boolean(column.filter && view.fetchOptionsFor(column));
  const { panel, toolbarConfig } = useV2FilterPanelToolbar({
    toolbar: props.toolbar
      ? {
          ...props.toolbar,
          filterPanel: props.toolbar.filterPanel ?? {},
        }
      : undefined,
    columns,
    filters,
    canFilter,
    committedSearchOf: (key) => state.query.columnSearch[key] ?? "",
  });
  // Mobile chỉ có nhóm lọc (không có chế độ xem tùy chỉnh): vẫn nhớ filter đã chọn và bộ lọc ghim
  const views = useV2ViewPresets({
    tableId: props.tableId,
    filterGroup: toolbarConfig?.filterGroup,
    storage: props.viewPresetStorage,
  });
  const pinnedFilters = useV2PinnedFilters({
    config: toolbarConfig?.filterPanel,
    columns: columns.filter(canFilter),
    views,
    dateRanges: state.query.dateRanges,
  });
  const slots = React.useMemo(() => resolveMobileSlots(columns), [columns]);
  const selected = React.useMemo(
    () => new Set(selection.keys),
    [selection.keys],
  );
  const selectionSummary = useV2SelectionSummaryModel({
    columns,
    items: view.rows,
    getRowKey,
    selectedKeys: selection.keys,
    enableRowSelection: Boolean(props.enableRowSelection),
    option: props.selectionSummary,
  });
  const slot = useV2ToolbarPortal();
  const isSheetOpen = sheetOpen || panel.open;
  const handleSheetOpenChange = (next: boolean) => {
    setSheetOpen(next);
    if (!next && panel.open) panel.close();
  };

  return (
    <div className={cn("flex h-full min-h-0 flex-col gap-2", props.className)}>
      {!props.hideToolbar && (
        <V2StandardTableMobileToolbar
          activeFilterCount={state.activeFilterCount}
          onClearAllFilters={state.resetAll}
          selectedCount={selection.selectedCount}
          toolbarExtra={
            pinnedFilters.columns.length > 0 ? (
              <V2TablePinnedFilters
                columns={pinnedFilters.columns}
                state={state}
                filters={filters}
                lead={props.toolbarExtra}
              />
            ) : (
              props.toolbarExtra
            )
          }
          config={toolbarConfig && { ...toolbarConfig, viewModes: undefined }}
          portalTarget={slot}
          onClearSelection={() => selection.onRowSelectionChange({})}
          loading={loading}
          search={{
            value: state.query.search ?? "",
            onChange: state.setSearch,
          }}
          onOpenSheet={() => setSheetOpen(true)}
        />
      )}
      {props.toolbarNote}
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {view.rows.length === 0 && loading ? (
          <V2TableSkeletonCards
            loadingLabel={t("v2.table.loading", "Đang tải dữ liệu...")}
          />
        ) : view.rows.length === 0 ? (
          <V2TableEmptyNotice
            columns={columns}
            state={state}
            filters={filters}
            filterGroup={props.toolbar?.filterGroup}
            emptyLabel={
              props.emptyLabel ?? t("v2.table.empty", "Không có dữ liệu")
            }
          />
        ) : (
          <ul className={cn("flex flex-col gap-2", loading && "opacity-60")}>
            {view.rows.map((row, rowIndex) => {
              const key = getRowKey(row);
              const index = view.startIndex + rowIndex + 1;
              const canExpand = Boolean(
                props.renderExpandedRow &&
                (props.canExpandRow ? props.canExpandRow(row, index) : true),
              );
              return (
                <V2StandardTableMobileCard
                  key={key}
                  row={row}
                  rowIndex={rowIndex}
                  rowKey={key}
                  startIndex={view.startIndex}
                  slots={slots}
                  isSelected={selected.has(key)}
                  isExpanded={canExpand && expansion.isExpanded(key)}
                  canExpand={canExpand}
                  onToggleExpand={() => expansion.toggleExpand(key)}
                  renderExpandedRow={props.renderExpandedRow}
                  enableRowSelection={props.enableRowSelection}
                  selectOnRowClick={Boolean(
                    props.enableRowSelection && props.selectOnRowClick,
                  )}
                  rowActions={rowActions}
                  getRowClassName={props.getRowClassName}
                  onToggleSelect={selection.toggleKey}
                />
              );
            })}
          </ul>
        )}
      </div>
      {selectionSummary.visible && (
        <div className="flex shrink-0 justify-end">
          <V2SelectionSummary
            count={selectionSummary.count}
            metrics={selectionSummary.metrics}
            primaryKey={selectionSummary.primaryKey}
          />
        </div>
      )}
      {!props.hidePagination && (
        <V2TablePagination
          page={state.query.page}
          pageSize={state.query.pageSize}
          total={view.total}
          onPageChange={state.setPage}
          onPageSizeChange={state.setPageSize}
          variant={V2TablePaginationVariant.MOBILE}
          className="mt-2 shrink-0 pb-12 sm:pb-0"
        />
      )}
      <V2TableSearchFilterSheet
        open={isSheetOpen}
        onOpenChange={handleSheetOpenChange}
        search={
          toolbarConfig?.search
            ? { value: state.query.search ?? "", onChange: state.setSearch }
            : undefined
        }
        searchPlaceholder={toolbarConfig?.search?.placeholder}
        filterGroup={toolbarConfig?.filterGroup}
        activeFilterCount={state.activeFilterCount}
        onClearAllFilters={state.resetAll}
        filterDrawer={{
          panel,
          columns,
          state,
          filters,
          extraContent: props.toolbar?.filterPanel?.extraContent,
          pins: pinnedFilters.pins,
        }}
      />
    </div>
  );
}
