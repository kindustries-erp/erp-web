import * as React from "react";
import { BookmarkPlus } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ColumnToggleList } from "@/v2/shared/components/molecules/v2-column-toggle/V2ColumnToggle.list";
import { V2FilterColumnSearch } from "@/v2/shared/components/molecules/v2-filter-column-search";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildActiveFilterChips } from "../../utils/v2ActiveFilterChips";
import { V2TableFilterCards } from "../V2StandardTable.filtercards";
import { V2TableFilterChips } from "../V2StandardTable.filterchips";
import { groupFilterColumns } from "./V2TableFilterDrawer.groups";
import { V2InlineCreateViewForm } from "./V2TableFilterDrawer.inline-forms";
import { V2TableFilterPresetsTab } from "./V2TableFilterDrawer.presets";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import { V2FilterDrawerTab } from "./V2TableFilterDrawer.ui.hook";

export interface V2TableFilterDrawerBodyProps<
  T,
> extends V2TableFilterDrawerProps<T> {
  tab: V2FilterDrawerTab;
}

/** Nội dung chung của drawer lọc (desktop và mobile): tab Cột hoặc tab Bộ lọc đã lưu */
export function V2TableFilterDrawerBody<T>({
  tab,
  panel,
  columns,
  state,
  filters,
  extraContent,
  presets,
  columnToggle,
  inlineCreateMode,
  onInlineCreateModeChange,
  filterCreate,
  viewCreate,
}: V2TableFilterDrawerBodyProps<T>) {
  const { t } = useV2Translation();
  const chips = React.useMemo(
    () => buildActiveFilterChips(state.query, columns, t),
    [state.query, columns, t],
  );
  const activeKeys = React.useMemo(
    () => new Set(chips.map((c) => c.columnKey)),
    [chips],
  );

  if (tab === V2FilterDrawerTab.COLUMN_VISIBILITY && columnToggle) {
    const visibleKeys = columnToggle.columns
      .filter((c) => c.visible)
      .map((c) => c.key);
    return (
      <V2Stack gap="sm">
        {inlineCreateMode === "view" && viewCreate && (
          <V2InlineCreateViewForm
            visibleKeys={visibleKeys}
            groupOptions={viewCreate.groupOptions}
            defaultFilterKey={viewCreate.defaultFilterKey}
            isNameTaken={viewCreate.isNameTaken}
            onSubmit={(input) => {
              viewCreate.onSubmit(input);
              onInlineCreateModeChange?.(null);
            }}
            onCancel={() => onInlineCreateModeChange?.(null)}
          />
        )}
        <V2Text variant="body-sm" color="muted">
          {t(
            "v2.table.tableSettingsColumnsHint",
            "Bật/tắt và kéo thả để sắp xếp thứ tự cột hiển thị",
          )}
        </V2Text>
        <V2ColumnToggleList
          columns={columnToggle.columns}
          onToggle={columnToggle.onToggle}
          onReorder={columnToggle.onReorder}
        />
      </V2Stack>
    );
  }

  if (tab === V2FilterDrawerTab.PRESETS && presets) {
    return (
      <V2TableFilterPresetsTab
        presets={presets}
        query={state.query}
        inlineCreateMode={inlineCreateMode}
        onInlineCreateModeChange={onInlineCreateModeChange}
        filterCreate={filterCreate}
      />
    );
  }

  const groups = groupFilterColumns(panel.visibleColumns);
  return (
    <div className="flex flex-col gap-3">
      {extraContent}
      <V2FilterColumnSearch
        value={panel.colSearch}
        onChange={panel.setColSearch}
      />
      {chips.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <V2Text
              as="span"
              variant="caption"
              className="text-[10px] font-semibold uppercase tracking-wider"
            >
              {t("v2.table.activeFilters", { count: chips.length })}
            </V2Text>
            {presets?.onCreate && (
              <V2Button
                type="button"
                size="xs"
                variant="ghost"
                leftIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
                onClick={presets.onCreate}
              >
                {t("v2.table.saveCurrentFilter", "Lưu bộ lọc")}
              </V2Button>
            )}
          </div>
          <V2TableFilterChips
            chips={chips}
            onReveal={panel.reveal}
            onRemove={state.clearColumn}
          />
        </div>
      )}
      <V2Text
        as="span"
        variant="caption"
        weight="semibold"
        className="uppercase tracking-wider"
      >
        {t("v2.table.filterByColumn", {
          count: panel.visibleColumns.length,
        })}
      </V2Text>
      {panel.visibleColumns.length === 0 ? (
        <V2Text as="p" variant="caption" className="py-6 text-center">
          {t("v2.table.noMatchingColumns")}
        </V2Text>
      ) : (
        groups.map((group) => (
          <DrawerSection
            key={group.key}
            title={t(group.labelKey)}
            count={group.columns.length}
            collapsible
            defaultCollapsed={false}
            bodyClassName="flex flex-col gap-1.5"
          >
            <V2TableFilterCards
              columns={group.columns}
              state={state}
              filters={filters}
              activeKeys={activeKeys}
              expandedKey={panel.expandedKey}
              onExpandedChange={panel.setExpanded}
              autoCommit
            />
          </DrawerSection>
        ))
      )}
    </div>
  );
}
