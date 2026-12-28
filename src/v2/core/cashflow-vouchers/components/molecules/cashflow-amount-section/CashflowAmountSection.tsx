import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../cashflow-vouchers.locale";

export interface CashflowAmountFigure {
  key: string;
  label: string;
  value: number;
}

export interface CashflowAmountSectionProps {
  figures: CashflowAmountFigure[];
}

/** Khối Số tiền ở cột phải khi xem: phần đã trừ và phần còn lại, đặt cạnh nhau. */
export const CashflowAmountSection: React.FC<CashflowAmountSectionProps> = ({
  figures,
}) => {
  const { t } = useV2Translation();
  return (
    <DrawerSection
      title={t("v2.cashflowVouchers.detail.amount")}
      className="mb-0"
    >
      <div className="grid grid-cols-2 gap-3" data-testid="cashflow-amounts">
        {figures.map(({ key, label, value }) => (
          <div key={key} className="min-w-0">
            <V2Text variant="helper" color="muted" className="block">
              {label}
            </V2Text>
            <V2Text weight="semibold" className="tabular-nums">
              {formatAmount(value)}
            </V2Text>
          </div>
        ))}
      </div>
    </DrawerSection>
  );
};
CashflowAmountSection.displayName = "CashflowAmountSection";
