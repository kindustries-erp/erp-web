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

export interface V2HeaderChoiceItem {
  key: string;
  label: string;
}

interface ChoiceProps {
  items: V2HeaderChoiceItem[];
  activeKey?: string;
  placeholder: string;
  onSelect: (key: string | null) => void;
}

/** Dropdown chọn một nhóm (hoặc "Tất cả") ngay trong popover cột; chọn là áp dụng ngay. */
export const V2HeaderChoiceDropdown: React.FC<ChoiceProps> = ({
  items,
  activeKey,
  placeholder,
  onSelect,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const active = items.find((item) => item.key === activeKey);
  const option = (key: string | null, label: string, selected: boolean) => (
    <V2Button
      key={key ?? "__all"}
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => {
        onSelect(key);
        setOpen(false);
      }}
      className={cn(
        "h-auto w-full justify-between rounded-sm px-2.5 py-1.5 text-xs font-normal",
        selected && "bg-muted font-medium",
      )}
    >
      <V2Text as="span" variant="body-sm">
        {label}
      </V2Text>
      {selected && <V2Icon icon={Check} size={13} />}
    </V2Button>
  );

  return (
    <div className="border-b border-border-light px-2.5 py-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={placeholder}
            className="h-7 w-full justify-between px-2.5 text-xs font-normal"
          >
            <V2Text
              as="span"
              variant="body-sm"
              truncate
              color={active ? "default" : "muted"}
            >
              {active ? active.label : placeholder}
            </V2Text>
            <V2Icon icon={ChevronDown} size={13} className="opacity-60" />
          </V2Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56 p-1">
          <div className="flex flex-col">
            {option(null, t("v2.table.quickFilterAll", "Tất cả"), !active)}
            {items.map((item) =>
              option(item.key, item.label, item.key === active?.key),
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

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

/** Dropdown chọn nhanh nhóm lọc theo toán tử (ví dụ nhóm tuổi nợ) ngay trong popover cột. */
export const V2QuickPresetDropdown: React.FC<Props> = ({
  presets,
  operator,
  onSelect,
}) => {
  const { t } = useV2Translation();
  return (
    <V2HeaderChoiceDropdown
      items={presets}
      activeKey={presets.find((p) => sameFilter(operator, p.filter))?.key}
      placeholder={t("v2.table.quickFilterPlaceholder", "Chọn nhanh nhóm...")}
      onSelect={(key) =>
        onSelect(presets.find((p) => p.key === key)?.filter ?? null)
      }
    />
  );
};
