import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import type { GarageCaseSummaryFigures } from "../garageCaseEntrySummary.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryPayer } from "./GarageCaseEntryPayer";

export interface GarageCaseEntryInternalPayerProps {
  summary: GarageCaseSummaryFigures;
  /** Xe bảo hiểm đã có khung Khách hàng trả riêng (`GarageCaseEntryPayers`). */
  isInsuranceVehicle: boolean;
  hasTax: boolean;
}

/** Khung Nội bộ thanh toán; xe thường có thêm khung Khách hàng trả để thấy số khách thực trả. */
export function GarageCaseEntryInternalPayer({
  summary: s,
  isInsuranceVehicle,
  hasTax,
}: GarageCaseEntryInternalPayerProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.${key}`, fallback);
  const internalLabel = k("payers.internal", "Nội bộ thanh toán");
  if (s.internalPaid <= 0) return null;

  return (
    <>
      {!isInsuranceVehicle && (
        <GarageCaseEntryPayer
          data-testid="garage-case-entry-customer-pays"
          title={k("customerPayLabel", "Khách hàng trả")}
          items={[
            {
              label: k("payers.beforeInternal", "Trước thuế, chưa trừ"),
              value: formatQuoteNumber(s.afterDiscount),
            },
            {
              label: internalLabel,
              value: `-${formatQuoteNumber(s.internalPaid)}`,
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
      )}
      <GarageCaseEntryPayer
        data-testid="garage-case-entry-internal-pays"
        title={internalLabel}
        items={[
          {
            label: k("payers.internalCost", "Ghi vào chi phí, không thuế"),
            value: formatQuoteNumber(s.internalPaid),
          },
        ]}
        totalLabel={k("payers.internalTotal", "Tổng nội bộ thanh toán")}
        total={s.internalPaid}
      />
    </>
  );
}
