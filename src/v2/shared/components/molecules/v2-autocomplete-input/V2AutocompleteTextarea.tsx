import type * as React from "react";

import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { cn } from "@/v2/shared/utils/cn";

export interface V2AutocompleteTextareaProps extends Omit<
  React.ComponentProps<typeof V2Textarea>,
  "onChange" | "value" | "ref"
> {
  value: string;
  onTextChange: (text: string) => void;
}

/** Chữ và lề của ô phải trùng với lớp đo chiều cao, nếu không hai bên xuống dòng lệch nhau. */
const BOX = "px-2 py-[5px] text-xs leading-4 md:text-xs md:leading-4";

/**
 * Ô nhập tự giãn theo nội dung, thuần CSS: lớp `::after` chứa cùng chữ nằm chung một ô lưới nên quyết định chiều
 * cao, không đo bằng JS (đo lại sau mỗi phím làm bảng nhảy).
 */
export function V2AutocompleteTextarea({
  value,
  onTextChange,
  className,
  ...props
}: V2AutocompleteTextareaProps) {
  return (
    <div
      data-value={value}
      className={cn(
        "grid w-full after:invisible after:whitespace-pre-wrap after:break-words after:border after:border-transparent after:content-[attr(data-value)_'_'] after:[grid-area:1/1]",
        "after:px-2 after:py-[5px] after:text-xs after:leading-4",
      )}
    >
      <V2Textarea
        {...props}
        rows={1}
        value={value}
        className={cn(
          "min-h-7 min-w-0 resize-none overflow-hidden break-words [grid-area:1/1]",
          BOX,
          className,
        )}
        onChange={(event) => {
          const next = event.target.value.replace(/\s*\r?\n\s*/g, " ");
          // Chỉ bấm Enter: không phải nội dung mới, giữ nguyên chữ.
          if (next.trimEnd() === value.trimEnd() && next !== event.target.value)
            return;
          onTextChange(next);
        }}
      />
    </div>
  );
}
