import * as React from "react";
import { ChevronDown, X } from "lucide-react";
import {
  V2Button,
  V2Icon,
  V2Input,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2PopoverDismiss } from "@/v2/shared/hooks/useV2PopoverDismiss";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";
import { useV2MultiCombobox } from "./V2MultiCombobox.hook";
import { V2MultiComboboxList } from "./V2MultiComboboxList";
import type { V2MultiComboboxProps } from "./V2MultiCombobox.type";

export const V2MultiCombobox: React.FC<V2MultiComboboxProps> = ({
  options,
  value,
  onValueChange,
  placeholder,
  searchable = true,
  searchPlaceholder,
  clearable = false,
  emptyLabel,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}) => {
  const { t } = useV2Translation();
  const c = useV2MultiCombobox({ options, value, searchable, onValueChange });
  const containerRef = React.useRef<HTMLDivElement>(null);
  // Popover trong drawer (Radix Dialog) không tự đóng khi bấm ra ngoài: dùng hook chung như V2Combobox
  useV2PopoverDismiss({
    open: c.open,
    onClose: () => c.setOpen(false),
    containerRef,
    panelSelector: "[data-v2-multi-combobox-panel]",
  });
  const hint = placeholder ?? t("v2.form.selectPlaceholder", "Chọn...");
  const canClear = clearable && value.length > 0 && !disabled;
  const [first, ...rest] = c.selected;
  const countLabel = t("v2.form.selectedCount", {
    count: value.length,
    defaultValue: `Đã chọn ${value.length}`,
  });

  const trigger = (
    <V2Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={c.open}
      aria-haspopup="listbox"
      aria-multiselectable="true"
      aria-label={ariaLabel ?? hint}
      disabled={disabled}
      title={c.selected.map((o) => o.label).join(", ") || undefined}
      className={cn(
        "flex w-full items-center justify-start gap-2 rounded-md border border-input bg-background pl-3 font-normal shadow-none hover:bg-background hover:text-foreground",
        V2_FIELD_SIZE_CLASS,
        canClear ? "pr-16" : "pr-9",
        V2_DRAWER_FOCUS_RING_CLASS,
        "disabled:cursor-not-allowed disabled:opacity-50",
      )}
    >
      <V2Text
        as="span"
        className="flex min-w-0 flex-1 items-center gap-1 text-left"
      >
        <V2Text as="span" truncate color={first ? "default" : "muted"}>
          {first?.label ?? hint}
        </V2Text>
        {rest.length > 0 && (
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="shrink-0 rounded bg-muted px-1.5"
          >
            +{rest.length}
          </V2Text>
        )}
      </V2Text>
    </V2Button>
  );

  const content = (
    <div
      className="flex flex-col gap-1"
      data-v2-multi-combobox-panel=""
      onKeyDown={c.onKeyDown}
    >
      {value.length > 0 && (
        <V2Text variant="caption" color="muted" className="block px-2 pt-1">
          {countLabel}
        </V2Text>
      )}
      {searchable && (
        <V2Input
          sizeVariant="sm"
          autoFocus
          value={c.query}
          placeholder={
            searchPlaceholder ?? t("v2.form.searchPlaceholder", "Tìm kiếm...")
          }
          aria-label={
            searchPlaceholder ?? t("v2.form.searchPlaceholder", "Tìm kiếm...")
          }
          onChange={(event) => c.setQuery(event.target.value)}
        />
      )}
      <V2MultiComboboxList
        filtered={c.filtered}
        value={value}
        activeIndex={c.activeIndex}
        emptyLabel={emptyLabel ?? t("v2.form.noResults", "Không có kết quả")}
        onActiveIndexChange={c.setActiveIndex}
        onToggle={c.toggle}
      />
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <V2Popover
        trigger={trigger}
        content={content}
        open={c.open}
        onOpenChange={c.setOpen}
        align="start"
        arrow={false}
        glass={false}
        hideCloseButton
        title={hint}
        className="z-[9999] w-64 p-1"
        triggerClassName="w-full"
      />
      {/* Cùng bố cục với V2Combobox: nút bỏ chọn rồi tới mũi tên. */}
      <div className="pointer-events-none absolute right-3 top-1/2 flex h-4 -translate-y-1/2 items-center gap-1">
        {canClear && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t("v2.form.clearSelection", "Bỏ lựa chọn")}
            className="pointer-events-auto h-5 w-5 p-0 text-muted-fg hover:text-foreground"
            onClick={c.clear}
          >
            <V2Icon icon={X} size={14} />
          </V2Button>
        )}
        <V2Icon icon={ChevronDown} size={16} className="shrink-0 opacity-60" />
      </div>
    </div>
  );
};
V2MultiCombobox.displayName = "V2MultiCombobox";
