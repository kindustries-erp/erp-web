import { getOperatorGroup } from "@/v2/shared/components/molecules/v2-column-header-filter";
import {
  V2_ALL_MATCHING_VALUE,
  type ColumnValueType,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { formatCompositeFilterValue } from "@/v2/shared/utils/v2TableFormat";
import type { V2FilterColumn } from "../filterpanel/V2StandardTable.filtercards";
import { linkedFilterLabel } from "./v2LinkedFilter";

export interface V2ActiveFilterChip {
  id: string;
  columnKey: string;
  label: string;
  summary: string;
  valueType: ColumnValueType;
}

type Translate = (key: string, options?: Record<string, unknown>) => string;

const formatDate = (iso?: string): string => {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso ?? "…");
};

/** "Tháng 12/2026" khi khoảng ngày đúng trọn một tháng. */
const wholeMonth = (from = "", to = "", t: Translate): string | null => {
  const [year, month] = from.split("-").map(Number);
  if (!year || !month) return null;
  const mm = String(month).padStart(2, "0");
  const last = new Date(year, month, 0).getDate();
  return from === `${year}-${mm}-01` && to === `${year}-${mm}-${last}`
    ? t("v2.table.monthLabel", { month: `${mm}/${year}` })
    : null;
};

const summarizeValues = (
  values: string[],
  t: Translate,
  labelOf: (value: string) => string | undefined,
): string => {
  if (values[0] === V2_ALL_MATCHING_VALUE) return `"${values[1] ?? ""}"`;
  if (values.length === 1) {
    return (
      labelOf(values[0]) ??
      formatCompositeFilterValue(values[0], t("v2.table.blank"))
    );
  }
  return t("v2.table.valuesCount", { count: values.length });
};

/** Mỗi cột đang lọc (kể cả khóa phụ `linkedSelect`) là một chip; gỡ chip = `state.clearColumn(columnKey, ...linkedFilterKeys(column))` */
export function buildActiveFilterChips(
  query: V2TableQuery,
  columns: V2FilterColumn[],
  t: Translate,
  /** Nhãn hiển thị của giá trị; trả undefined thì hiện giá trị gốc */
  labelOf?: (columnKey: string, value: string) => string | undefined,
  /** `monthLabel`: khoảng ngày trọn tháng hiện gọn thành tên tháng */
  options: { monthLabel?: boolean } = {},
): V2ActiveFilterChip[] {
  return columns.flatMap((column) => {
    const valueType = column.filter?.valueType;
    if (!valueType) return [];
    const { key } = column;
    const parts: string[] = [];

    const linked = linkedFilterLabel(column, query);
    if (linked) parts.push(linked);

    const values = query.columnFilters[key] ?? [];
    if (values.length > 0) {
      parts.push(summarizeValues(values, t, (v) => labelOf?.(key, v)));
    }

    const search = (query.columnSearch[key] ?? "").trim();
    if (search) parts.push(`"${search}"`);

    const op = query.columnOperators[key];
    if (op) {
      const name = t(
        `v2.table.operators.${getOperatorGroup(valueType) ?? "text"}.${op.operator}`,
      );
      const range = op.valueTo ? `${op.value} – ${op.valueTo}` : op.value;
      parts.push(`${name} ${range}`.trim());
    }

    const range = query.dateRanges[key];
    if (range && (range.from || range.to)) {
      const month = options.monthLabel
        ? wholeMonth(range.from, range.to, t)
        : null;
      parts.push(
        month ?? `${formatDate(range.from)} – ${formatDate(range.to)}`,
      );
    }

    return parts.length === 0
      ? []
      : [
          {
            id: key,
            columnKey: key,
            label: column.label,
            summary: parts.join(" · "),
            valueType,
          },
        ];
  });
}
