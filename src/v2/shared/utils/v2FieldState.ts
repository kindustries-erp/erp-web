import { cn } from "./cn";
import { V2_DRAWER_FOCUS_RING_CLASS } from "./v2FocusRing";

export interface V2FieldStateOptions {
  disabled?: boolean;
  inactive?: boolean;
  error?: boolean | string;
}

/**
 * Class chuẩn cho trạng thái `disabled` và `inactive` của form field V2.
 * Dùng semantic theme tokens (`bg-muted`, `border-border`, `text-muted-foreground`) để match mọi theme.
 */
export const V2_FIELD_DISABLED_CLASS =
  "disabled:pointer-events-none disabled:select-none disabled:caret-transparent disabled:cursor-not-allowed disabled:bg-muted/60 disabled:border-border/60 disabled:text-muted-foreground disabled:opacity-65";

export const V2_FIELD_INACTIVE_CLASS =
  "bg-muted/40 border-border/50 text-foreground/80 cursor-default select-text caret-transparent focus:ring-0 focus-visible:ring-0 focus:border-border/50 focus-visible:border-border/50";

export function getV2FieldStateClasses({
  disabled,
  inactive,
  error,
}: V2FieldStateOptions): string {
  return cn(
    inactive ? V2_FIELD_INACTIVE_CLASS : V2_DRAWER_FOCUS_RING_CLASS,
    V2_FIELD_DISABLED_CLASS,
    error &&
      !disabled &&
      !inactive &&
      "border-destructive focus-visible:ring-destructive",
  );
}
