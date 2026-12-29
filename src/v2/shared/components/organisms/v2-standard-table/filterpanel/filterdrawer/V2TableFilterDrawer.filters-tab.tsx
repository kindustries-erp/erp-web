import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FilterColumnSearch } from "@/v2/shared/components/molecules/v2-filter-column-search";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildActiveFilterChips } from "../../utils/v2ActiveFilterChips";
import { V2TableFilterRows } from "../V2StandardTable.filterrows";
import { useV2FilterValueLabels } from "../V2StandardTable.valuelabels.hook";
import { V2InlineCreateFilterForm } from "./V2TableFilterDrawer.inline-forms";
import { V2TableSavedFilters } from "./V2TableFilterDrawer.presets";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";

export interface V2TableFiltersTabProps<T> extends V2TableFilterDrawerProps<T> {
  showSort?: boolean;
  touch?: boolean;
}

/** Tab Bộ lọc: bộ lọc đã lưu, form lưu, ô tìm cột và danh sách cột theo thứ tự bảng. */
export function V2TableFiltersTab<T>({
  panel,
  columns,
  state,
  filters,
  extraContent,
  pins,
  presets,
  inlineCreateMode,
  onInlineCreateModeChange,
  filterCreate,
  showSort,
  touch,
}: V2TableFiltersTabProps<T>) {
  const { t } = useV2Translation();
  const labelOf = useV2FilterValueLabels(columns, state.query, filters);
  const summaries = new Map(
    buildActiveFilterChips(state.query, columns, t, labelOf).map((chip) => [
      chip.columnKey,
      chip.summary,
    ]),
  );

  return (
    <div className="flex flex-col gap-3">
      {presets && <V2TableSavedFilters presets={presets} />}
      {inlineCreateMode === "filter" && filterCreate && (
        <V2InlineCreateFilterForm
          query={state.query}
          groupOptions={filterCreate.groupOptions}
          defaultGroupKey={filterCreate.defaultGroupKey}
          isNameTaken={filterCreate.isNameTaken}
          onSubmit={(draft) => {
            filterCreate.onSubmit(draft);
            onInlineCreateModeChange?.(null);
          }}
          onCancel={() => onInlineCreateModeChange?.(null)}
        />
      )}
      {extraContent}
      <V2FilterColumnSearch
        value={panel.colSearch}
        onChange={panel.setColSearch}
      />
      {panel.visibleColumns.length === 0 ? (
        <V2Text as="p" variant="caption" className="py-6 text-center">
          {t("v2.table.noMatchingColumns", "Không có cột phù hợp")}
        </V2Text>
      ) : (
        <V2TableFilterRows
          columns={panel.visibleColumns}
          state={state}
          filters={filters}
          summaries={summaries}
          expandedKey={panel.expandedKey}
          onExpandedChange={panel.setExpanded}
          showSort={showSort}
          pins={pins}
          touch={touch}
        />
      )}
    </div>
  );
}
