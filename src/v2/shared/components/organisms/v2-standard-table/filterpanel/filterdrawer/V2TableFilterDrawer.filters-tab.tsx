import * as React from "react";
import { BookmarkPlus } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2FilterColumnSearch } from "@/v2/shared/components/molecules/v2-filter-column-search";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildActiveFilterChips } from "../../utils/v2ActiveFilterChips";
import { linkedFilterKeys } from "../../utils/v2LinkedFilter";
import { V2TableFilterCards } from "../V2StandardTable.filtercards";
import { V2TableFilterChips } from "../V2StandardTable.filterchips";
import { groupFilterColumns } from "./V2TableFilterDrawer.groups";
import { V2InlineCreateFilterForm } from "./V2TableFilterDrawer.inline-forms";
import { V2TableFilterPresetsTab } from "./V2TableFilterDrawer.presets";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";

/** Dựng cặp panel Trái (chọn cột lọc) & Phải (xem trước + bộ lọc đã lưu) cho tab Bộ lọc. */
export function useFilterTabPanels<T>({
  panel,
  columns,
  state,
  filters,
  extraContent,
  presets,
  inlineCreateMode,
  onInlineCreateModeChange,
  filterCreate,
}: V2TableFilterDrawerProps<T>) {
  const { t } = useV2Translation();
  const chips = React.useMemo(
    () => buildActiveFilterChips(state.query, columns, t),
    [state.query, columns, t],
  );
  const activeKeys = React.useMemo(
    () => new Set(chips.map((c) => c.columnKey)),
    [chips],
  );
  const groups = groupFilterColumns(panel.visibleColumns);

  const leftPanel = (
    <DrawerSection
      title={t("v2.table.filterByColumn", {
        count: panel.visibleColumns.length,
      })}
      bodyClassName="flex flex-col gap-3"
    >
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
            {inlineCreateMode !== "filter" && presets?.onCreate && (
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
            onRemove={(key) =>
              state.clearColumn(
                key,
                ...linkedFilterKeys(columns.find((c) => c.key === key)),
              )
            }
          />
        </div>
      )}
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
    </DrawerSection>
  );

  const rightPanel = presets ? (
    <DrawerSection
      title={t("v2.table.filterTabPresets", "Bộ lọc đã lưu")}
      count={presets.presets.length}
      bodyClassName="flex flex-col gap-2"
    >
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
      <V2TableFilterPresetsTab
        presets={presets}
        showCreateButton={inlineCreateMode !== "filter"}
      />
    </DrawerSection>
  ) : undefined;

  return { leftPanel, rightPanel };
}
