import * as React from "react";
import {
  V2ColumnFilterCompactPanel,
  V2ColumnSortToggle,
} from "@/v2/shared/components/molecules/v2-column-header-filter";
import { V2FilterRow } from "@/v2/shared/components/molecules/v2-filter-card";
import { linkedFilterKeys } from "../utils/v2LinkedFilter";
import {
  columnFilterProps,
  type V2TableFilterCardsProps,
} from "./V2StandardTable.filtercards";

export interface V2TableFilterRowsProps extends Omit<
  V2TableFilterCardsProps,
  "activeKeys"
> {
  /** Tóm tắt điều kiện đang lọc theo khóa cột */
  summaries: Map<string, string>;
  /** Đặt sắp xếp trong thân từng cột (mobile); không bật thì là nút nhỏ ngay trên dòng */
  showSort?: boolean;
  /** Dòng cao 44px cho màn hình cảm ứng */
  touch?: boolean;
}

/** Danh sách lọc phẳng của drawer: mỗi cột một dòng, theo đúng thứ tự truyền vào */
export function V2TableFilterRows({
  columns,
  state,
  filters,
  summaries,
  expandedKey,
  onExpandedChange,
  showSort,
  touch,
}: V2TableFilterRowsProps) {
  return (
    <div className="divide-y divide-border-light border-y border-border-light">
      {columns.map((column) => {
        const spec = column.filter;
        if (!spec) return null;
        const { key } = column;
        return (
          <V2FilterRow
            key={key}
            columnKey={key}
            title={column.label}
            summary={summaries.get(key)}
            onClear={() => state.clearColumn(key, ...linkedFilterKeys(column))}
            action={
              showSort ? undefined : (
                <V2ColumnSortToggle
                  label={column.label}
                  valueType={spec.valueType}
                  sort={state.getSort(key)}
                  onSortChange={(direction) => state.setSort(key, direction)}
                />
              )
            }
            open={expandedKey === key}
            onOpenChange={(open) => onExpandedChange(key, open)}
            touch={touch}
          >
            <V2ColumnFilterCompactPanel
              {...columnFilterProps(column, spec, { state, filters })}
              showSort={showSort}
            />
          </V2FilterRow>
        );
      })}
    </div>
  );
}
