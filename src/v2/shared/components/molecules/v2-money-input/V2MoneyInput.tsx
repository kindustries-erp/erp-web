import * as React from "react";

import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import type { V2NumberInputProps } from "@/v2/shared/components/atoms/v2-number-input";
import { V2AmountInWords } from "@/v2/shared/components/molecules/v2-amount-in-words";
import { cn } from "@/v2/shared/utils/cn";

export interface V2MoneyInputProps extends Omit<
  V2NumberInputProps,
  "allowNegative"
> {
  /** Ẩn dòng "Bằng chữ" (mặc định hiện) */
  hideWords?: boolean;
  /** Class cho khung bọc ngoài (ô nhập + dòng chữ); `className` vẫn áp vào ô nhập */
  wrapperClassName?: string;
}

/**
 * Ô nhập số tiền VND (không âm, mặc định số nguyên), bên dưới hiện số tiền bằng chữ theo locale (vi/en).
 * Mọi prop khác (min, max, decimals, disabled, aria-*) chuyển thẳng xuống `V2NumberInput`.
 */
export const V2MoneyInput = React.forwardRef<
  HTMLInputElement,
  V2MoneyInputProps
>(
  (
    {
      hideWords = false,
      wrapperClassName,
      decimals = 0,
      min = 0,
      value,
      ...rest
    },
    ref,
  ) => (
    <div className={cn("flex w-full min-w-0 flex-col gap-1", wrapperClassName)}>
      <V2NumberInput
        ref={ref}
        value={value}
        decimals={decimals}
        min={min}
        {...rest}
      />
      {!hideWords && <V2AmountInWords value={value} />}
    </div>
  ),
);
V2MoneyInput.displayName = "V2MoneyInput";
