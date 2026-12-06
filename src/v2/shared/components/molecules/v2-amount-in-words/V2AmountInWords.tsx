import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { moneyToWords } from "@/v2/shared/utils/v2MoneyWords";

export interface V2AmountInWordsProps {
  /** Số tiền đang nhập (VND). 0, rỗng hoặc không hợp lệ thì không hiện gì. */
  value: number | string | null | undefined;
}

/** Số tiền bằng chữ dưới ô nhập tiền, theo locale hiện tại (vi/en). Thông báo cho trình đọc màn hình khi đổi. */
export const V2AmountInWords: React.FC<V2AmountInWordsProps> = ({ value }) => {
  const { locale, t } = useV2Translation();
  const words = moneyToWords(value ?? "", locale);
  if (!words) return null;
  return (
    <V2Text
      variant="caption"
      color="muted"
      className="leading-snug"
      data-testid="v2-amount-in-words"
      aria-live="polite"
    >
      <V2Text as="span" color="inherit" className="font-semibold">
        {t("v2.common.amountInWordsPrefix")}
      </V2Text>
      {` ${words}`}
    </V2Text>
  );
};
V2AmountInWords.displayName = "V2AmountInWords";
