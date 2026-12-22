import { V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import { GarageCaseAmountText } from "../garage-case-amount-text";

export interface GarageCaseOutstandingCellProps {
  item: Pick<
    GarageCaseListItem,
    | "outstandingAmount"
    | "customerOutstandingAmount"
    | "insurerOutstandingAmount"
  >;
}

const tone = (value: number | null | undefined) =>
  value === 0 ? "positive" : "pending";

/**
 * Còn phải thu. Phiếu có phần bảo hiểm (API trả `insurerOutstandingAmount`) thì tách hai dòng KH và BH,
 * không thì một số tổng. Số do API tính, web không tự trừ.
 */
export function GarageCaseOutstandingCell({
  item,
}: GarageCaseOutstandingCellProps) {
  const { t } = useV2Translation();
  const insurer = item.insurerOutstandingAmount;
  if (insurer === null || insurer === undefined) {
    return (
      <GarageCaseAmountText
        value={item.outstandingAmount}
        tone={tone(item.outstandingAmount)}
      />
    );
  }
  const line = (label: string, value: number | null | undefined) => (
    <V2Stack className="w-full flex-row items-baseline justify-end gap-1.5">
      <V2Text as="span" variant="caption" color="muted">
        {label}
      </V2Text>
      <GarageCaseAmountText value={value} tone={tone(value)} />
    </V2Stack>
  );
  return (
    <V2Stack
      className="w-full gap-0.5"
      data-testid="garage-case-outstanding-split"
    >
      {line(
        t("v2.garageCases.progress.customerShort", "KH"),
        item.customerOutstandingAmount,
      )}
      {line(t("v2.garageCases.progress.insurerShort", "BH"), insurer)}
    </V2Stack>
  );
}
