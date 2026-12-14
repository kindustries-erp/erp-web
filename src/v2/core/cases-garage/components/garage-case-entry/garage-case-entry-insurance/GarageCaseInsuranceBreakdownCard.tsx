import { V2DrawerRowList, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseDetail } from "../../../cases";
import {
  garageCaseQuoteDiscountAmount,
  garageCaseQuoteRateBase,
  type GarageCaseQuoteDraft,
} from "../garageCaseEntryQuote.helper";

export interface GarageCaseInsuranceBreakdownCardProps {
  record: GarageCaseDetail;
  values: GarageCaseQuoteDraft;
  preTaxAmount: number;
  linesWithTax: number;
}

/** Card giải thích cách tính phân bổ bảo hiểm/khách hàng và gốc tính hoa hồng (khớp style Tổng kết). */
export function GarageCaseInsuranceBreakdownCard({
  record,
  values,
  preTaxAmount,
  linesWithTax,
}: GarageCaseInsuranceBreakdownCardProps) {
  const { t } = useV2Translation();
  const k = (sub: string, fb: string) =>
    t(`v2.garageCaseEntry.insuranceSection.${sub}`, fb);

  const discount = garageCaseQuoteDiscountAmount(values, preTaxAmount) ?? 0;
  const afterDiscount = Math.max(
    Math.round((preTaxAmount - discount) * 100) / 100,
    0,
  );
  const deductible =
    typeof values.deductibleAmount === "number" ? values.deductibleAmount : 0;
  const penalty =
    typeof values.penaltyAmount === "number" ? values.penaltyAmount : 0;
  const afterPenalty = garageCaseQuoteRateBase(values, preTaxAmount);
  const totalWithTax =
    preTaxAmount > 0
      ? Math.round(((linesWithTax * afterDiscount) / preTaxAmount) * 100) / 100
      : linesWithTax;
  const insurerPay =
    typeof values.insurerReceivableAmount === "number"
      ? values.insurerReceivableAmount
      : (record.insurerReceivableAmount ?? 0);
  const customerPay = Math.round((totalWithTax - insurerPay) * 100) / 100;

  return (
    <V2Stack
      gap="xs"
      className="min-w-0 rounded-lg border border-border-light bg-surface p-3"
      data-testid="garage-case-insurance-breakdown"
    >
      <V2Text variant="caption" weight="bold">
        {k("breakdownTitle", "Cách tính phân bổ & gốc hoa hồng")}
      </V2Text>
      <V2DrawerRowList
        rows={[
          {
            key: "afterDiscount",
            label: k("afterDiscount", "(1) Sau chiết khấu (trước thuế)"),
            value: formatFullCurrency(afterDiscount),
          },
          {
            key: "deductions",
            label: k("deductions", "(2) Miễn thường + Giảm trừ/Chế tài"),
            value: `− ${formatFullCurrency(deductible + penalty)}`,
          },
          {
            key: "afterPenalty",
            label: k("afterPenalty", "(3) Sau chế tài (gốc tính hoa hồng)"),
            value: formatFullCurrency(afterPenalty),
            valueClassName: "font-semibold",
          },
          {
            key: "totalWithTax",
            label: k("totalWithTax", "(4) Tổng phải thu (sau thuế)"),
            value: formatFullCurrency(totalWithTax),
          },
          {
            key: "insurerPay",
            label: k("insurerPay", "→ Bảo hiểm trả (sau thuế)"),
            value: formatFullCurrency(insurerPay),
          },
          {
            key: "customerPay",
            label: k("customerPay", "→ Khách hàng trả (sau thuế)"),
            value: formatFullCurrency(customerPay),
            valueClassName: "font-semibold",
          },
        ]}
      />
    </V2Stack>
  );
}
