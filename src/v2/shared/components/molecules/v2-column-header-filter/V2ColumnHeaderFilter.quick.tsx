import * as React from "react";
import {
  Check,
  ChevronDown,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2OperatorFilter } from "@/v2/shared/types/v2-table";
import { Popover, PopoverContent, PopoverTrigger } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import type { V2QuickOperatorPreset } from "./V2ColumnHeaderFilter.type";

interface Props {
  presets: V2QuickOperatorPreset[];
  operator?: V2OperatorFilter;
  onSelect: (filter: V2OperatorFilter | null) => void;
}

const sameFilter = (
  a: V2OperatorFilter | undefined,
  b: V2OperatorFilter,
): boolean =>
  Boolean(a) &&
  a?.operator === b.operator &&
  (a?.value ?? "") === (b.value ?? "") &&
  (a?.valueTo ?? "") === (b.valueTo ?? "");

/** Dropdown chọn nhanh nhóm lọc (ví dụ nhóm tuổi nợ) ngay trong popover cột. */
export const V2QuickPresetDropdown: React.FC<Props> = ({
  presets,
  operator,
  onSelect,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const active = presets.find((p) => sameFilter(operator, p.filter));

  return (
    <div className="border-b border-border-light px-2.5 py-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={t(
              "v2.table.quickFilterPlaceholder",
              "Chọn nhanh nhóm...",
            )}
            className="h-7 w-full justify-between px-2.5 text-xs font-normal"
          >
            <V2Text
              as="span"
              variant="body-sm"
              truncate
              color={active ? "default" : "muted"}
            >
              {active
                ? active.label
                : t("v2.table.quickFilterPlaceholder", "Chọn nhanh nhóm...")}
            </V2Text>
            <V2Icon icon={ChevronDown} size={13} className="opacity-60" />
          </V2Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56 p-1">
          <div className="flex flex-col">
            <V2Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onSelect(null);
                setOpen(false);
              }}
              className={cn(
                "h-auto w-full justify-between rounded-sm px-2.5 py-1.5 text-xs font-normal",
                !active && "bg-muted font-medium",
              )}
            >
              <V2Text as="span" variant="body-sm">
                {t("v2.table.quickFilterAll", "Tất cả")}
              </V2Text>
              {!active && <V2Icon icon={Check} size={13} />}
            </V2Button>
            {presets.map((preset) => {
              const selected = active?.key === preset.key;
              return (
                <V2Button
                  key={preset.key}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onSelect(preset.filter);
                    setOpen(false);
                  }}
                  className={cn(
                    "h-auto w-full justify-between rounded-sm px-2.5 py-1.5 text-xs font-normal",
                    selected && "bg-muted font-medium",
                  )}
                >
                  <V2Text as="span" variant="body-sm">
                    {preset.label}
                  </V2Text>
                  {selected && <V2Icon icon={Check} size={13} />}
                </V2Button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
