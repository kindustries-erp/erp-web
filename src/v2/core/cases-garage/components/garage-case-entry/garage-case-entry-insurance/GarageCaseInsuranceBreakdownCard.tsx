import { V2DrawerRowList, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseInsuranceFigures } from "../garageCaseInsuranceSplit.helper";

export interface GarageCaseInsuranceBreakdownCardProps {
  figures: GarageCaseInsuranceFigures;
}

/** Card giải thích cách tính phân bổ bảo hiểm/khách hàng và gốc tính hoa hồng (khớp style Tổng kết). */
export function GarageCaseInsuranceBreakdownCard({
  figures,
}: GarageCaseInsuranceBreakdownCardProps) {
  const { t } = useV2Translation();
  const k = (sub: string, fb: string) =>
    t(`v2.garageCaseEntry.insuranceSection.${sub}`, fb);
  const taxed = figures.withTax;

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
            value: formatFullCurrency(figures.afterDiscount),
          },
          {
            key: "deductions",
            label: k("deductions", "(2) Miễn thường + Giảm trừ/Chế tài"),
            value: `− ${formatFullCurrency(figures.deductions)}`,
          },
          {
            key: "afterPenalty",
            label: k("afterPenalty", "(3) Sau chế tài (gốc tính hoa hồng)"),
            value: formatFullCurrency(figures.afterPenalty),
            valueClassName: "font-semibold",
          },
          {
            key: "totalWithTax",
            label: taxed
              ? k("totalWithTax", "(4) Tổng phải thu (sau thuế)")
              : k("totalNoTax", "(4) Tổng phải thu (không thuế)"),
            value: formatFullCurrency(figures.totalWithTax),
          },
          {
            key: "insurerPay",
            label: taxed
              ? k("insurerPay", "→ Bảo hiểm trả (sau thuế)")
              : k("insurerPayNoTax", "→ Bảo hiểm trả (không thuế)"),
            value: formatFullCurrency(figures.insurer),
          },
          {
            key: "customerPay",
            label: taxed
              ? k("customerPay", "→ Khách hàng trả (sau thuế)")
              : k("customerPayNoTax", "→ Khách hàng trả (không thuế)"),
            value: formatFullCurrency(figures.customer),
            valueClassName: "font-semibold",
          },
        ]}
      />
      {figures.fromKgara && (
        <V2Text variant="caption" color="muted">
          {k(
            "kgaraSource",
            "Tổng, BH trả và khách trả lấy theo số liệu đã lưu",
          )}
        </V2Text>
      )}
    </V2Stack>
  );
}
