import type * as React from "react";
import {
  V2Button,
  V2FilterChip,
  V2Text,
  buildActiveFilterChips,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2_BLANK_VALUE } from "@/v2/shared/types/v2-table";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  sheetValueType,
  toFilterQuery,
} from "../../../domain/rules/sheetFilter.rule";
import { formatFilterValue } from "../../../domain/rules/sheetGrid.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";
import type { ReconciliationFilterBarProps } from "./ReconciliationFilterBar.type";

/** Đang lọc gì và còn bao nhiêu hàng; bấm × bỏ từng điều kiện. Không lọc thì không hiện. */
export const ReconciliationFilterBar: React.FC<
  ReconciliationFilterBarProps
> = ({
  columns,
  hiddenKeys,
  filters,
  extras = [],
  shown,
  total,
  onRemove,
  onClear,
}) => {
  const { t } = useV2Translation();
  const k = useReconciliationText();
  const chips = buildActiveFilterChips(
    toFilterQuery(filters),
    columns.map((c) => ({
      key: c.key,
      label: hiddenKeys.includes(c.key)
        ? k("filterBar.hiddenColumn", { name: c.header })
        : c.header,
      filter: { valueType: sheetValueType(c) },
    })),
    t,
    (key, value) => {
      const column = columns.find((c) => c.key === key);
      return column && value !== V2_BLANK_VALUE
        ? formatFilterValue(value, column)
        : undefined;
    },
  );
  if (!chips.length && !extras.length) return null;
  return (
    <div
      role="group"
      aria-label={k("filterBar.title")}
      className="flex flex-none flex-wrap items-center gap-1.5 px-1"
    >
      <V2Text as="span" variant="caption" color="muted" aria-live="polite">
        {k("filterBar.count", {
          shown: formatNumber(shown),
          total: formatNumber(total),
        })}
      </V2Text>
      {extras.map((e) => (
        <V2FilterChip
          key={e.id}
          label={e.label}
          summary={e.summary}
          onRemove={e.onRemove}
        />
      ))}
      {chips.map((c) => (
        <V2FilterChip
          key={c.id}
          label={c.label}
          summary={c.summary}
          onRemove={() => onRemove(c.columnKey)}
        />
      ))}
      <V2Button variant="link" size="xs" onClick={onClear}>
        {k("filterBar.clear")}
      </V2Button>
    </div>
  );
};
ReconciliationFilterBar.displayName = "ReconciliationFilterBar";
