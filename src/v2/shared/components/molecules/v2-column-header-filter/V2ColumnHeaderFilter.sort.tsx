import * as React from "react";
import {
  ArrowDown01,
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUp10,
  ArrowUpAZ,
  ArrowUpNarrowWide,
  EyeOff,
  V2Button,
  V2Icon,
  V2Text,
  X,
  type V2IconType,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType, TableSortState } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";

export interface SortMeta {
  ascIcon: V2IconType;
  descIcon: V2IconType;
  ascKey: string;
  ascFallback: string;
  descKey: string;
  descFallback: string;
}

export const getSortMeta = (valueType: ColumnValueType): SortMeta => {
  if (valueType === ColumnValueType.DATE) {
    return {
      ascIcon: ArrowUpNarrowWide,
      descIcon: ArrowDownWideNarrow,
      ascKey: "v2.table.sortAscDate",
      ascFallback: "Cũ → mới",
      descKey: "v2.table.sortDescDate",
      descFallback: "Mới → cũ",
    };
  }
  if (valueType === ColumnValueType.NUMBER) {
    return {
      ascIcon: ArrowDown01,
      descIcon: ArrowUp10,
      ascKey: "v2.table.sortAscNumber",
      ascFallback: "Nhỏ → lớn",
      descKey: "v2.table.sortDescNumber",
      descFallback: "Lớn → nhỏ",
    };
  }
  return {
    ascIcon: ArrowDownAZ,
    descIcon: ArrowUpAZ,
    ascKey: "v2.table.sortAscText",
    ascFallback: "A → Z",
    descKey: "v2.table.sortDescText",
    descFallback: "Z → A",
  };
};

interface Props {
  valueType: ColumnValueType;
  sort: TableSortState;
  onSortChange: (direction: TableSortState) => void;
  onHideColumn?: () => void;
  onClose: () => void;
}

const ACTIVE_CLASS =
  "bg-[color:color-mix(in_srgb,var(--primary)_14%,var(--surface))] font-semibold text-primary hover:bg-[color:color-mix(in_srgb,var(--primary)_18%,var(--surface))] hover:text-primary";
const INACTIVE_CLASS =
  "bg-transparent font-normal text-muted-fg hover:bg-surface-hover/60 hover:text-foreground";

export const V2ColumnHeaderSortBar: React.FC<Props> = ({
  valueType,
  sort,
  onSortChange,
  onHideColumn,
  onClose,
}) => {
  const { t } = useV2Translation();
  const meta = getSortMeta(valueType);
  const isAsc = sort === TableSortState.ASC;
  const isDesc = sort === TableSortState.DESC;
  const hasSort = sort !== TableSortState.NONE;

  const toggle = (target: TableSortState) => {
    onSortChange(sort === target ? TableSortState.NONE : target);
    onClose();
  };

  return (
    <div className="border-b border-border-light p-2.5">
      <div className="flex items-center gap-1.5">
        <div className="grid h-8 flex-1 grid-cols-2 divide-x divide-border overflow-hidden rounded-lg border border-border bg-muted/50">
          <V2Button
            variant="ghost"
            size="sm"
            aria-label={t("v2.table.sortAsc", "Sắp xếp tăng dần")}
            className={cn(
              "h-full w-full min-w-0 justify-center gap-1.5 rounded-none border-0 px-2 text-xs transition-colors",
              isAsc ? ACTIVE_CLASS : INACTIVE_CLASS,
            )}
            onClick={() => toggle(TableSortState.ASC)}
          >
            <V2Icon icon={meta.ascIcon} size={14} className="shrink-0" />
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              truncate
              className="font-inherit"
            >
              {t(meta.ascKey, meta.ascFallback)}
            </V2Text>
          </V2Button>

          <V2Button
            variant="ghost"
            size="sm"
            aria-label={t("v2.table.sortDesc", "Sắp xếp giảm dần")}
            className={cn(
              "h-full w-full min-w-0 justify-center gap-1.5 rounded-none border-0 px-2 text-xs transition-colors",
              isDesc ? ACTIVE_CLASS : INACTIVE_CLASS,
            )}
            onClick={() => toggle(TableSortState.DESC)}
          >
            <V2Icon icon={meta.descIcon} size={14} className="shrink-0" />
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              truncate
              className="font-inherit"
            >
              {t(meta.descKey, meta.descFallback)}
            </V2Text>
          </V2Button>
        </div>

        {hasSort && (
          <V2Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("v2.table.clearSort", "Bỏ sắp xếp")}
            title={t("v2.table.clearSort", "Bỏ sắp xếp")}
            className="h-8 w-8 shrink-0 rounded-lg border border-border bg-muted/50 p-0 text-muted-fg transition-colors hover:border-[color:color-mix(in_srgb,var(--destructive)_40%,transparent)] hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              onSortChange(TableSortState.NONE);
              onClose();
            }}
          >
            <V2Icon icon={X} size={14} />
          </V2Button>
        )}

        {onHideColumn && (
          <V2Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("v2.table.hideColumn", "Ẩn cột")}
            title={t("v2.table.hideColumn", "Ẩn cột")}
            className="h-8 w-8 shrink-0 rounded-lg border border-border bg-muted/50 p-0 text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
            onClick={() => {
              onHideColumn();
              onClose();
            }}
          >
            <V2Icon icon={EyeOff} size={14} />
          </V2Button>
        )}
      </div>
    </div>
  );
};
