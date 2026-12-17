import { Check } from "lucide-react";
import { V2Icon, V2Text } from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import type { V2ComboboxOption } from "../v2-combobox/V2Combobox.type";

export interface V2MultiComboboxListProps {
  filtered: V2ComboboxOption[];
  value: string[];
  activeIndex: number;
  emptyLabel: string;
  onActiveIndexChange: (index: number) => void;
  onToggle: (option: V2ComboboxOption) => void;
}

/** Danh sách lựa chọn của V2MultiCombobox: dấu tick theo giá trị đang chọn, dòng đang trỏ phím được tô nền */
export const V2MultiComboboxList = ({
  filtered,
  value,
  activeIndex,
  emptyLabel,
  onActiveIndexChange,
  onToggle,
}: V2MultiComboboxListProps) => (
  <ul
    role="listbox"
    aria-multiselectable="true"
    className="max-h-60 overflow-y-auto"
  >
    {filtered.length === 0 && (
      <li className="px-2 py-3 text-center">
        <V2Text variant="body-sm" color="muted">
          {emptyLabel}
        </V2Text>
      </li>
    )}
    {filtered.map((option, index) => {
      const checked = value.includes(option.value);
      return (
        <li
          key={option.value}
          role="option"
          aria-selected={checked}
          aria-disabled={option.disabled}
          onMouseEnter={() => onActiveIndexChange(index)}
          onClick={() => onToggle(option)}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm",
            index === activeIndex && "bg-accent",
            option.disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <V2Icon
            icon={Check}
            size={16}
            aria-hidden
            className={cn("shrink-0", checked ? "opacity-100" : "opacity-0")}
          />
          <V2Text as="span" className="min-w-0 flex-1">
            <V2Text as="span" truncate className="block">
              {option.label}
            </V2Text>
            {option.description && (
              <V2Text
                as="span"
                variant="caption"
                color="muted"
                truncate
                className="block"
              >
                {option.description}
              </V2Text>
            )}
          </V2Text>
        </li>
      );
    })}
  </ul>
);
