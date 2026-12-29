import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  V2Button,
  V2Icon,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType, TableSortState } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { getSortMeta } from "./V2ColumnHeaderFilter.sort";

export interface V2ColumnSortToggleProps {
  /** Tên cột, dùng trong nhãn của nút */
  label: string;
  valueType: ColumnValueType;
  sort: TableSortState;
  onSortChange: (direction: TableSortState) => void;
}

const NEXT: Record<TableSortState, TableSortState> = {
  [TableSortState.NONE]: TableSortState.ASC,
  [TableSortState.ASC]: TableSortState.DESC,
  [TableSortState.DESC]: TableSortState.NONE,
};

const ICON = {
  [TableSortState.NONE]: ArrowUpDown,
  [TableSortState.ASC]: ArrowUp,
  [TableSortState.DESC]: ArrowDown,
};

/** Nút sắp xếp nhỏ của một cột: mỗi lần bấm chuyển tăng, giảm rồi bỏ. */
export const V2ColumnSortToggle: React.FC<V2ColumnSortToggleProps> = ({
  label,
  valueType,
  sort,
  onSortChange,
}) => {
  const { t } = useV2Translation();
  const meta = getSortMeta(valueType);
  const direction = {
    [TableSortState.NONE]: "",
    [TableSortState.ASC]: t(meta.ascKey, meta.ascFallback),
    [TableSortState.DESC]: t(meta.descKey, meta.descFallback),
  }[sort];
  const name = `${t("v2.table.sortColumn", "Sắp xếp")}: ${label}`;
  const text = direction ? `${name} (${direction})` : name;
  return (
    <V2Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={text}
      title={text}
      data-sort={sort}
      onClick={() => onSortChange(NEXT[sort])}
      className={cn(
        "h-7 w-7",
        direction
          ? "bg-[color:color-mix(in_srgb,var(--primary)_14%,var(--surface))] text-primary hover:text-primary"
          : "text-muted-fg hover:text-foreground",
      )}
    >
      <V2Icon icon={ICON[sort]} size={14} />
    </V2Button>
  );
};
