import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import type { GarageCaseSummaryFigures } from "../garageCaseEntrySummary.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryPayer } from "./GarageCaseEntryPayer";

export interface GarageCaseEntryCustomerPayerProps {
  summary: GarageCaseSummaryFigures;
  hasTax: boolean;
}

/** Khung Khách hàng trả của xe thường có Nội bộ thanh toán, để thấy số khách thực trả. */
export function GarageCaseEntryCustomerPayer({
  summary: s,
  hasTax,
}: GarageCaseEntryCustomerPayerProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.${key}`, fallback);

  return (
    <GarageCaseEntryPayer
      data-testid="garage-case-entry-customer-pays"
      title={k("customerPayLabel", "Khách hàng trả")}
      items={[
        {
          label: k("payers.beforeInternal", "Trước thuế, chưa trừ"),
          value: formatQuoteNumber(s.afterDiscount),
        },
        {
          label: k("payers.internal", "Trừ: Nội bộ thanh toán"),
          value: formatQuoteNumber(s.internalPaid),
          subtract: true,
        },
        ...(hasTax
          ? [
              {
                label: k("columns.taxAmount", "Tiền thuế"),
                value: formatQuoteNumber(s.totalTax),
              },
            ]
          : []),
      ]}
      totalLabel={k("payers.customerTotal", "Tổng khách hàng trả")}
      total={s.totalWithTax}
    />
  );
}
