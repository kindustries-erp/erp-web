import * as React from "react";
import {
  SearchX,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2FilterChip } from "@/v2/shared/components/atoms/v2-filter-chip";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import type { V2FilterGroup } from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import type { V2FilterColumn } from "../filterpanel/V2StandardTable.filtercards";
import { useV2FilterValueLabels } from "../filterpanel/V2StandardTable.valuelabels.hook";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import { buildActiveFilterChips } from "../utils/v2ActiveFilterChips";
import { linkedFilterKeys } from "../utils/v2LinkedFilter";

export interface V2TableEmptyNoticeProps {
  columns: V2FilterColumn[];
  state: Pick<
    V2TableState,
    "query" | "activeFilterCount" | "setSearch" | "clearColumn" | "clearFilters"
  >;
  filters: V2HeaderFilters;
  /** Nhóm lọc nhanh của trang; đang chọn nhóm khác mặc định thì tính là một điều kiện */
  filterGroup?: V2FilterGroup;
  /** Chữ hiện khi bảng trống mà không có điều kiện nào */
  emptyLabel: string;
}

/** Bảng 0 dòng: nêu các điều kiện đang áp dụng và cho gỡ từng điều kiện. */
export const V2TableEmptyNotice: React.FC<V2TableEmptyNoticeProps> = ({
  columns,
  state,
  filters,
  filterGroup,
  emptyLabel,
}) => {
  const { t } = useV2Translation();
  const { query, activeFilterCount } = state;
  const labelOf = useV2FilterValueLabels(columns, query, filters);
  const chips = buildActiveFilterChips(query, columns, t, labelOf, {
    monthLabel: true,
  });
  const keyword = query.search?.trim();
  const allKey = filterGroup?.allKey ?? "all";
  // Nhóm không có mục "tất cả" thì không có gì để gỡ về, nên không tính là điều kiện
  const canResetGroup = filterGroup?.items.some((item) => item.key === allKey);
  const group =
    filterGroup && canResetGroup && filterGroup.activeKey !== allKey
      ? filterGroup.items.find((item) => item.key === filterGroup.activeKey)
      : undefined;

  if (!keyword && !group && activeFilterCount === 0) {
    return (
      <V2Text
        as="p"
        variant="caption"
        color="muted"
        className="py-8 text-center"
      >
        {emptyLabel}
      </V2Text>
    );
  }

  const clearSearch = () => state.setSearch("");
  const clearColumn = (key: string) =>
    state.clearColumn(
      key,
      ...linkedFilterKeys(columns.find((column) => column.key === key)),
    );
  // Tìm mà không ra thường do đang giới hạn thời gian, nên gợi ý bỏ riêng điều kiện ngày
  const dateChips = keyword
    ? chips.filter((chip) => chip.valueType === ColumnValueType.DATE)
    : [];
  const showClearAll =
    activeFilterCount > 1 || (activeFilterCount === 1 && !dateChips.length);

  return (
    <div role="status" data-testid="v2-table-empty-notice">
      <V2EmptyState
        icon={<V2Icon icon={SearchX} size={20} />}
        title={t("v2.table.noMatchTitle")}
        className="[&>div:last-child]:w-full"
        action={
          <div className="flex flex-col items-center gap-3">
            <div className="flex max-w-full flex-wrap justify-center gap-1.5">
              {keyword && (
                <V2FilterChip
                  label={t("v2.table.searchKeyword")}
                  summary={`"${keyword}"`}
                  onRemove={clearSearch}
                />
              )}
              {group && filterGroup && (
                <V2FilterChip
                  label={filterGroup.title ?? t("v2.table.filterGroupTitle")}
                  summary={group.label}
                  onRemove={() => filterGroup.onChange(allKey)}
                />
              )}
              {chips.map((chip) => (
                <V2FilterChip
                  key={chip.id}
                  label={chip.label}
                  summary={chip.summary}
                  onRemove={() => clearColumn(chip.columnKey)}
                />
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-sm:w-full max-sm:flex-col max-sm:[&>button]:min-h-11">
              {keyword && (
                <V2Button type="button" size="sm" onClick={clearSearch}>
                  {t("v2.table.clearKeyword")}
                </V2Button>
              )}
              {dateChips.map((chip) => (
                <V2Button
                  key={chip.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => clearColumn(chip.columnKey)}
                >
                  {t("v2.table.dropFilter", { label: chip.label })}
                </V2Button>
              ))}
              {showClearAll && (
                <V2Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={state.clearFilters}
                >
                  {t(
                    group
                      ? "v2.table.dropColumnFilters"
                      : "v2.table.dropAllFilters",
                  )}
                </V2Button>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
};
V2TableEmptyNotice.displayName = "V2TableEmptyNotice";
