import * as React from "react";

import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { cn } from "@/v2/shared/utils/cn";
import { V2_PHONE_PREFIX, toV2PhoneLocal } from "@/v2/shared/utils/v2Phone";
import type { V2PhoneInputProps } from "./V2PhoneInput.type";

/**
 * Tiền tố `+84` cố định đặt trong ô (dùng chung với ô SĐT có gợi ý).
 * `leading-[normal]` khớp line-height mặc định của chữ trong `<input>`, để `+84` cùng hàng với số nhập.
 */
export const V2PhonePrefix: React.FC<{ className?: string }> = ({
  className,
}) => (
  <span
    // `leading-[normal]` đặt sau `className`: cỡ chữ truyền vào (`text-xs`…) kéo theo line-height riêng.
    className={cn(
      "text-sm tabular-nums text-muted-fg",
      className,
      "leading-[normal]",
    )}
  >
    {V2_PHONE_PREFIX}
  </span>
);

/** Ô nhập SĐT Việt Nam: tiền tố +84 cố định, chỉ nhận 9 số thuê bao (gõ hay dán `0…`, `+84…` đều được). */
export const V2PhoneInput = React.forwardRef<
  HTMLInputElement,
  V2PhoneInputProps
>(({ value, onChange, inputClassName, ...props }, ref) => (
  <V2Input
    ref={ref}
    type="tel"
    inputMode="numeric"
    autoComplete="tel-national"
    leftIcon={<V2PhonePrefix />}
    inputClassName={cn("pl-10 tabular-nums", inputClassName)}
    value={value}
    onChange={(e) => onChange(toV2PhoneLocal(e.target.value))}
    {...props}
  />
));
V2PhoneInput.displayName = "V2PhoneInput";
