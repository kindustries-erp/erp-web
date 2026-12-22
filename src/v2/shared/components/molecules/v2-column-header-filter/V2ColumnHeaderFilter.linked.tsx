import * as React from "react";
import {
  ChevronDown,
  V2Button,
  V2CheckboxRow,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Popover, PopoverContent, PopoverTrigger } from "@/v2/shared/ui";
import { V2HeaderChoiceDropdown } from "./V2ColumnHeaderFilter.quick";
import type { V2LinkedSelectFilter } from "./V2ColumnHeaderFilter.type";

interface MultiProps {
  items: { key: string; label: string }[];
  selected: string[];
  placeholder: string;
  onChange: (keys: string[]) => void;
}

/** Dropdown chọn nhiều nhóm ngay trong popover cột: tick là áp dụng ngay, menu vẫn mở. */
export const V2HeaderMultiChoiceDropdown: React.FC<MultiProps> = ({
  items,
  selected,
  placeholder,
  onChange,
}) => {
  const { t } = useV2Translation();
  const labels = items
    .filter((item) => selected.includes(item.key))
    .map((item) => item.label);
  // Giữ thứ tự của danh sách nhóm, không theo thứ tự tick.
  const toggle = (key: string) =>
    onChange(
      items
        .map((item) => item.key)
        .filter((k) =>
          k === key ? !selected.includes(k) : selected.includes(k),
        ),
    );

  return (
    <div className="border-b border-border-light px-2.5 py-2">
      <Popover>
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
              color={labels.length ? "default" : "muted"}
            >
              {labels.length ? labels.join(", ") : placeholder}
            </V2Text>
            <V2Icon icon={ChevronDown} size={13} className="opacity-60" />
          </V2Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56 p-1">
          <div className="flex flex-col">
            {items.map((item) => (
              <V2CheckboxRow
                key={item.key}
                ariaLabel={item.label}
                checked={selected.includes(item.key)}
                onToggle={() => toggle(item.key)}
              >
                <V2Text as="span" variant="body-sm">
                  {item.label}
                </V2Text>
              </V2CheckboxRow>
            ))}
            <V2Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!selected.length}
              onClick={() => onChange([])}
              className="mt-1 h-7 justify-start px-2 text-xs font-normal"
            >
              {t("v2.table.linkedClearAll", "Bỏ chọn tất cả")}
            </V2Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

interface LinkedProps {
  linked: V2LinkedSelectFilter;
  selected: string[];
  onChange?: (values: string[]) => void;
  /** Đóng popover cột (chỉ dùng ở chế độ chọn một). */
  onClose: () => void;
}

/** Ô chọn nhóm ghi vào khóa lọc phụ: chọn một (đóng popover) hoặc chọn nhiều (`multiple`, giữ menu). */
export const V2LinkedSelectSection: React.FC<LinkedProps> = ({
  linked,
  selected,
  onChange,
  onClose,
}) => {
  const items = linked.options.map((o) => ({ key: o.value, label: o.label }));
  if (linked.multiple) {
    return (
      <V2HeaderMultiChoiceDropdown
        items={items}
        selected={selected}
        placeholder={linked.placeholder}
        onChange={(keys) => onChange?.(keys)}
      />
    );
  }
  return (
    <V2HeaderChoiceDropdown
      items={items}
      activeKey={selected[0]}
      placeholder={linked.placeholder}
      onSelect={(key) => {
        onChange?.(key ? [key] : []);
        onClose();
      }}
    />
  );
};
