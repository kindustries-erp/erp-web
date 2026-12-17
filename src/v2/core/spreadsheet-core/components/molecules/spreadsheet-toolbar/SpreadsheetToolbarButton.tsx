import * as React from "react";
import { V2Button, V2Tooltip } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import {
  SPREADSHEET_RADIUS as RADIUS,
  SPREADSHEET_TONE as TONE,
} from "../../../utils/spreadsheetTone";

export interface SpreadsheetToolbarButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Nhãn cho aria-label và tooltip của app. */
  label: string;
  icon: React.ReactNode;
  /** Nút bật/tắt: truyền `true`/`false` để có `aria-pressed`; bỏ trống với nút lệnh thường. */
  active?: boolean;
}

/**
 * Nút icon 32px của toolbar bảng tính: tooltip app (V2Tooltip), aria-label, trạng thái bật/tắt.
 * forwardRef để dùng được làm trigger của V2Popover / V2Dropdown.
 */
export const SpreadsheetToolbarButton = React.forwardRef<
  HTMLButtonElement,
  SpreadsheetToolbarButtonProps
>(({ label, icon, active, className, ...rest }, ref) => (
  <V2Tooltip content={label} side="bottom">
    <V2Button
      ref={ref}
      type="button"
      variant="ghost"
      size="xs"
      aria-label={label}
      aria-pressed={active}
      data-active={active ? "true" : undefined}
      className={cn(
        "h-8 w-8 shrink-0 p-0",
        RADIUS.control,
        active ? TONE.toolActive : TONE.toolIdle,
        className,
      )}
      {...rest}
    >
      {icon}
    </V2Button>
  </V2Tooltip>
));
SpreadsheetToolbarButton.displayName = "SpreadsheetToolbarButton";
