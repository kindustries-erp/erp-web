import * as React from "react";
import {
  V2Textarea,
  type V2TextareaProps,
} from "@/v2/shared/components/atoms/v2-textarea";
import { cn } from "@/v2/shared/utils/cn";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";

export interface V2DrawerNoteFieldProps extends Omit<
  V2TextareaProps,
  "value" | "onChange" | "rows"
> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Ô ghi chú trên phiếu: khi trống cao bằng một ô nhập, gõ dài thì tự cao thêm,
 * tối đa bốn dòng rồi cuộn trong ô.
 */
export function V2DrawerNoteField({
  value,
  onChange,
  className,
  ...props
}: V2DrawerNoteFieldProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "";
      const border = el.offsetHeight - el.clientHeight;
      if (el.scrollHeight > el.clientHeight) {
        el.style.height = `${el.scrollHeight + border}px`;
      }
    };
    fit();
    // Drawer đổi cỡ thì chữ xuống dòng khác đi, nên tính lại
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value]);

  return (
    <V2Textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(
        "h-10 max-h-28 min-h-10 resize-none px-3 py-[7px] text-base leading-6",
        "sm:h-8 sm:max-h-[92px] sm:min-h-8 sm:py-[5px] sm:text-sm sm:leading-5",
        V2_DRAWER_FOCUS_RING_CLASS,
        className,
      )}
      {...props}
    />
  );
}
