import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type { V2KbdProps } from "./V2Kbd.type";

/** Gợi ý phím tắt: mỗi phần của tổ hợp là một ô `<kbd>` (chỉ là nhãn hiển thị, không bắt sự kiện). */
export const V2Kbd = React.forwardRef<HTMLSpanElement, V2KbdProps>(
  ({ keys, className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("inline-flex items-center gap-0.5 align-middle", className)}
      {...props}
    >
      {keys.map((key, index) => (
        <kbd
          key={`${key}-${index}`}
          className="inline-flex items-center justify-center h-4 min-w-[18px] px-1 rounded-[4px] bg-muted dark:bg-white/[0.08] text-[9px] font-semibold leading-none text-muted-fg dark:text-zinc-300 border border-[color:var(--item-border,var(--border))] dark:border-white/[0.08]"
        >
          {key}
        </kbd>
      ))}
    </span>
  ),
);
V2Kbd.displayName = "V2Kbd";
