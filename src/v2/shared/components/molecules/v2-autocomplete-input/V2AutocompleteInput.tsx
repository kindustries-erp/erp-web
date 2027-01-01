import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { V2Input } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import { withEscapeClaim } from "@/v2/shared/utils/escapeLayer";
import { V2ComboboxList } from "../v2-combobox/V2ComboboxList";
import { V2AutocompleteTextarea } from "./V2AutocompleteTextarea";
import { useV2AutocompleteInput } from "./V2AutocompleteInput.hook";
import type { V2AutocompleteInputProps } from "./V2AutocompleteInput.type";

const stopScrollPropagation = (event: React.SyntheticEvent) =>
  event.stopPropagation();

/**
 * Ô nhập chữ có danh sách gợi ý thả xuống ngay dưới ô (không mở sheet riêng để giữ bàn phím trên mobile).
 * Chọn gợi ý để điền nhanh; gõ chữ không có trong gợi ý thì giữ nguyên như ô nhập thường.
 * Danh sách gợi ý render qua portal để không bị khung cuộn hay ô bảng (overflow) cắt mất.
 */
export const V2AutocompleteInput: React.FC<V2AutocompleteInputProps> = ({
  value,
  onChange,
  options,
  onSelect,
  onSearchChange,
  filterOptions,
  loading = false,
  maxSuggestions = 8,
  placeholder,
  disabled,
  className,
  inputClassName,
  "aria-label": ariaLabel,
  leftIcon,
  inputMode,
  type = "text",
  error,
  sizeVariant = "lg",
  panelClassName,
  multiline = false,
  onBlur,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const listId = React.useId();
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const a = useV2AutocompleteInput({
    value,
    options,
    maxSuggestions,
    filterOptions,
    onChange,
    onSelect,
    onSearchChange,
  });

  const fieldProps = {
    role: "combobox",
    "aria-autocomplete": "list" as const,
    "aria-expanded": a.open,
    "aria-controls": listId,
    "aria-label": ariaLabel ?? placeholder,
    autoComplete: "off",
    error,
    value,
    placeholder,
    disabled,
    onFocus: () => a.setOpen(true),
    onBlur: () => {
      a.setOpen(false);
      onBlur?.();
    },
    onKeyDown: a.onKeyDown,
  };

  return (
    <PopoverPrimitive.Root
      open={a.open}
      onOpenChange={(next) => (!next ? a.setOpen(false) : undefined)}
    >
      <PopoverPrimitive.Anchor asChild>
        <div ref={anchorRef} className={cn("relative w-full", className)}>
          {multiline ? (
            <V2AutocompleteTextarea
              {...fieldProps}
              className={inputClassName}
              onTextChange={a.type}
            />
          ) : (
            <V2Input
              {...fieldProps}
              type={type}
              inputMode={inputMode}
              leftIcon={leftIcon}
              sizeVariant={sizeVariant}
              inputClassName={cn(
                sizeVariant === "lg" && "text-base md:text-sm",
                inputClassName,
              )}
              onChange={(e) => a.type(e.target.value)}
            />
          )}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          id={listId}
          role="presentation"
          data-v2-autocomplete-panel=""
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          // Focus ở lại ô nhập: không tự focus vào khung gợi ý khi mở/đóng.
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onEscapeKeyDown={withEscapeClaim()}
          // Bấm lại vào ô nhập không tính là bấm ngoài (không đóng danh sách).
          onInteractOutside={(e) => {
            if (anchorRef.current?.contains(e.target as Node))
              e.preventDefault();
          }}
          // Giữ focus ở ô nhập khi bấm gợi ý (không để blur đóng danh sách trước khi chọn).
          onMouseDown={(e) => e.preventDefault()}
          // Portal ra <body> nằm ngoài vùng khóa cuộn của Dialog modal (drawer): react-remove-scroll chặn
          // wheel/touchmove ở document. Dừng lan sự kiện để danh sách gợi ý cuộn được.
          onWheel={stopScrollPropagation}
          onTouchMove={stopScrollPropagation}
          className={cn(
            "z-[9999] w-[var(--radix-popover-trigger-width)] rounded-md border border-border bg-popover p-1 shadow-lg outline-none",
            panelClassName,
          )}
        >
          <V2ComboboxList
            options={a.suggestions}
            value={null}
            activeIndex={a.activeIndex}
            loading={loading && a.suggestions.length === 0}
            isMobile={isMobile}
            emptyLabel=""
            loadingText={t("v2.form.searching", "Đang tìm...")}
            onSelect={a.pick}
            onHoverIndex={a.setActiveIndex}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
V2AutocompleteInput.displayName = "V2AutocompleteInput";
