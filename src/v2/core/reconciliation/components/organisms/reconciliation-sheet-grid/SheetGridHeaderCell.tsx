import * as React from "react";
import {
  V2ColumnHeaderFilter,
  V2_IDLE_OPTIONS_STATE,
} from "@/v2/shared/components";
import {
  TableColumnAlign,
  TableSortState,
  V2_ALL_MATCHING_VALUE,
  type V2FilterOption,
} from "@/v2/shared/types/v2-table";
import { matchesNormalizedText } from "@/v2/shared/utils/v2SearchNormalize";
import {
  sheetValueType,
  withSheetFilter,
} from "../../../domain/rules/sheetFilter.rule";
import { formatFilterValue } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridColumn,
  SheetGridFilter,
  SheetGridViewState,
} from "../../../domain/types/sheetGrid.types";

export interface SheetGridHeaderCellProps {
  column: SheetGridColumn;
  view: SheetGridViewState;
  onViewChange: (view: SheetGridViewState) => void;
  getFilterOptions?: (key: string) => V2FilterOption[];
  onHide?: () => void;
}

/** Cột tiền có thể có hàng nghìn giá trị khác nhau: chỉ vẽ dần khi cuộn. */
const PAGE = 100;
const EMPTY: string[] = [];

/** Tên cột; bấm mở bảng lọc như Excel: sắp xếp, tìm, tích giá trị, điều kiện, khoảng ngày. */
export const SheetGridHeaderCell: React.FC<SheetGridHeaderCellProps> = ({
  column,
  view,
  onViewChange,
  getFilterOptions,
  onHide,
}) => {
  const { key, header } = column;
  const filter = view.filters[key];
  const [options, setOptions] = React.useState<V2FilterOption[] | null>(null);
  const [search, setSearch] = React.useState("");
  const [limit, setLimit] = React.useState(PAGE);
  // Bấm Áp dụng gọi lần lượt từng phần trong cùng một lần vẽ: gộp vào đây để phần sau không đè phần trước.
  const draft = React.useRef<SheetGridFilter>({});
  React.useLayoutEffect(() => {
    draft.current = filter ?? {};
  });
  const change = (patch: SheetGridFilter) => {
    draft.current = { ...draft.current, ...patch };
    onViewChange(withSheetFilter(view, key, draft.current));
  };
  const labelOf = (value: string) => formatFilterValue(value, column);
  const find = (text: string) =>
    (options ?? []).filter(
      (o) =>
        matchesNormalizedText(labelOf(o.value), text) ||
        matchesNormalizedText(o.value, text),
    );
  const found = find(search);

  return (
    <V2ColumnHeaderFilter
      columnKey={key}
      label={header}
      valueType={sheetValueType(column)}
      align={TableColumnAlign.LEFT}
      // Nút lọc luôn hiện, không đợi rê chuột, để biết cột nào cũng lọc được.
      className="h-7 [&_.opacity-0]:opacity-60 [&_span]:normal-case [&_span]:tracking-normal"
      sort={
        view.sort?.key === key
          ? (view.sort.direction as TableSortState)
          : TableSortState.NONE
      }
      onSortChange={(direction) =>
        onViewChange({
          ...view,
          sort: direction === TableSortState.NONE ? null : { key, direction },
        })
      }
      selected={filter?.values ?? EMPTY}
      onSelectedChange={(values) =>
        change({
          // "Chọn tất cả kết quả tìm": danh sách có đủ ở máy nên tích đúng các giá trị đang thấy.
          values:
            values[0] === V2_ALL_MATCHING_VALUE
              ? find(values[1] ?? "").map((o) => o.value)
              : values,
        })
      }
      search={filter?.search ?? ""}
      onSearchChange={(next) => change({ search: next })}
      operator={filter?.operator}
      onOperatorChange={(operator) =>
        change({ operator: operator ?? undefined })
      }
      dateRange={filter?.dateRange}
      onDateRangeChange={(range) => change({ dateRange: range ?? undefined })}
      onClear={() => onViewChange(withSheetFilter(view, key, null))}
      onHideColumn={column.required ? undefined : onHide}
      formatOptionLabel={labelOf}
      onOpenChange={(open) => {
        setOptions(open ? (getFilterOptions?.(key) ?? []) : null);
        setLimit(PAGE);
      }}
      onOptionsSearchChange={setSearch}
      optionsState={{
        ...V2_IDLE_OPTIONS_STATE,
        status: "ready",
        options: found.slice(0, limit),
        hasNextPage: found.length > limit,
        onLoadMore: () => setLimit((n) => n + PAGE),
      }}
    />
  );
};
SheetGridHeaderCell.displayName = "SheetGridHeaderCell";
