import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface V2PaymentTotalFirstProps {
  total: number | null;
  /** Còn lại do API tính; null khi chưa chốt. */
  balance: number | null;
  formatMoney: (value: number) => string;
  settledLabel: string;
  openLabel: string;
}

/**
 * Hai dòng của ô thu/chi: số tổng, rồi "Còn X" (vàng), đã đủ (xanh) hoặc chưa chốt (mờ). Không có số nào thì
 * chỉ hiện "—".
 */
export function V2PaymentTotalFirst({
  total,
  balance,
  formatMoney,
  settledLabel,
  openLabel,
}: V2PaymentTotalFirstProps) {
  const { t } = useV2Translation();
  if (total === null && balance === null)
    return (
      <V2Text as="span" weight="semibold">
        —
      </V2Text>
    );
  const [text, tone] =
    balance === null
      ? [openLabel, "text-muted-fg"]
      : balance <= 0
        ? [settledLabel, "text-success"]
        : [
            `${t("v2.paymentProgress.remaining", "Còn")} ${formatMoney(balance)}`,
            "text-warning",
          ];
  return (
    <>
      <V2Text as="span" weight="semibold">
        {total === null ? "—" : formatMoney(total)}
      </V2Text>
      <V2Text
        as="span"
        variant="caption"
        color="inherit"
        className={`whitespace-nowrap ${tone}`}
      >
        {text}
      </V2Text>
    </>
  );
}
