import * as React from "react";
import {
  V2TablePagination,
  V2TablePaginationVariant,
} from "@/v2/shared/components/molecules/v2-table-pagination";
import { V2TableContextMenu } from "@/v2/shared/components/molecules/v2-table-row-actions";
import { cn } from "@/v2/shared/utils/cn";
import { V2TableEmptyNotice } from "../empty";
import { V2TableGrid } from "../grid/V2StandardTable.grid";
import { V2TableFilterDrawer } from "../filterpanel/filterdrawer";
import { V2TablePinnedFilters } from "../filterpanel/V2StandardTable.pinnedfilters";
import { V2TableToolbar } from "../toolbar/V2StandardTable.toolbar";
import { fromPresetQuery } from "../utils/v2FilterPresets";
import type { V2StandardTableProps } from "../V2StandardTable.type";
import { useV2DesktopTable } from "./V2StandardTable.desktop.hook";

export function V2StandardTableDesktop<T>(props: V2StandardTableProps<T>) {
  const { loading = false } = props;
  const {
    columns,
    rowActions,
    onRowClick,
    onRowDoubleClick,
    state,
    selection,
    onToggleRowSelect,
    expansion,
    view,
    scroll,
    table,
    columnsByKey,
    filters,
    orderedKeys,
    onReorderColumns,
    onToggleColumn,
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
    leadInfo,
    toolbarProps,
    requestedTab,
    inlineCreateMode,
    setInlineCreateMode,
    hasTableSettings,
    isFullscreen,
    emptyLabel,
    loadingLabel,
  } = useV2DesktopTable(props);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col gap-2",
        props.className,
        isFullscreen && "fixed inset-0 z-[60] h-auto bg-background p-4",
      )}
    >
      {!props.hideToolbar && (
        <V2TableToolbar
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
          loading={loading}
          search={{
            value: state.query.search ?? "",
            onChange: state.setSearch,
          }}
          {...toolbarProps}
        />
      )}
      {props.toolbarNote}
      <div className="flex min-h-0 flex-1 gap-2">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div
            ref={scroll.scrollRef}
            className={cn(
              "group/lead relative [container-type:inline-size] flex min-h-0 w-full flex-1 flex-col overflow-auto [overflow-anchor:none] rounded-xl border border-border/20 dark:border-transparent bg-surface [box-shadow:var(--panel-shadow)] transition-shadow duration-150",
              scroll.isScrolledTop &&
                "shadow-[inset_0_4px_6px_-2px_rgba(0,0,0,0.05)]",
              scroll.isScrolledBottom &&
                "shadow-[inset_0_-4px_6px_-2px_rgba(0,0,0,0.05)]",
              props.containerClassName,
            )}
          >
            <V2TableGrid
              table={table}
              columnsByKey={columnsByKey}
              state={state}
              fetchOptionsFor={view.fetchOptionsFor}
              filters={filters}
              orderedKeys={orderedKeys}
              onReorderColumns={onReorderColumns}
              onToggleColumn={onToggleColumn}
              enableColumnVisibility={props.enableColumnVisibility}
              layoutKey={layoutKey}
              loading={loading}
              emptyLabel={emptyLabel}
              emptyContent={
                <V2TableEmptyNotice
                  columns={columns}
                  state={state}
                  filters={filters}
                  filterGroup={props.toolbar?.filterGroup}
                  emptyLabel={emptyLabel}
                />
              }
              loadingLabel={loadingLabel}
              menuRowKey={menuRowKey}
              rowActions={rowActions}
              leadInfo={leadInfo.items}
              getRowClassName={props.getRowClassName}
              onRowClick={onRowClick}
              onRowDoubleClick={onRowDoubleClick}
              selectOnRowClick={Boolean(
                props.enableRowSelection && props.selectOnRowClick,
              )}
              onToggleRowSelect={onToggleRowSelect}
              onRowContextMenu={menu.open}
              expandedKeys={expansion.expandedSet}
              renderExpandedRow={props.renderExpandedRow}
              summary={
                hasSummary
                  ? {
                      values: summaryValues,
                      page: state.query.page,
                      totalPages,
                      totalRows: view.total,
                      pageSize: state.query.pageSize,
                    }
                  : undefined
              }
            />
          </div>
          {!props.hidePagination && (
            <V2TablePagination
              page={state.query.page}
              pageSize={state.query.pageSize}
              total={view.total}
              onPageChange={state.setPage}
              onPageSizeChange={state.setPageSize}
              variant={V2TablePaginationVariant.DESKTOP}
              className="shrink-0"
            />
          )}
        </div>
      </div>
      <V2TableFilterDrawer
        panel={panel}
        columns={columns}
        state={state}
        filters={filters}
        extraContent={props.toolbar?.filterPanel?.extraContent}
        pins={pinnedFilters.pins}
        leadInfo={leadInfo.editor}
        columnToggle={hasTableSettings ? toolbarProps.columnToggle : undefined}
        requestedTab={requestedTab}
        inlineCreateMode={inlineCreateMode}
        onInlineCreateModeChange={setInlineCreateMode}
        filterCreate={{
          onSubmit: (draft) => {
            if (filterPresets.create(draft)) {
              state.applyQuery(fromPresetQuery(draft.query));
            }
          },
          isNameTaken: (name) => filterPresets.isNameTaken(name),
          groupOptions: views.filterGroup?.items,
          defaultGroupKey: filterPresets.defaultGroupKey,
        }}
        viewCreate={{
          onSubmit: views.createView,
          onCreate: toolbarProps.viewPresets?.viewModes?.onCreate,
          isNameTaken: (name) => views.isNameTaken(name),
          groupOptions: views.filterGroup?.items,
          defaultFilterKey: views.filterGroup?.activeKey,
        }}
        viewModes={toolbarProps.viewPresets?.viewModes}
        presets={{
          presets: filterPresets.presets,
          activeKey: filterPresets.activeKey,
          onSelect: filterPresets.select,
          onClearActive: filterPresets.clearActive,
          onCreate: filterPresets.canCreate
            ? () => toolbarProps.viewPresets?.filterPresets?.openCreate()
            : undefined,
          onEdit: filterPresets.openEdit,
          onDelete: filterPresets.requestDelete,
        }}
      />
      <V2TableContextMenu
        position={menu.state ? { x: menu.state.x, y: menu.state.y } : null}
        groups={menuGroups}
        onClose={menu.close}
      />
    </div>
  );
}
