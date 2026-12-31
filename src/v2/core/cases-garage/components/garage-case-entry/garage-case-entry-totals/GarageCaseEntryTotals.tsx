import { V2Stack } from "@/v2/shared/components";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { computeGarageCaseInsuranceFigures } from "../garageCaseInsuranceSplit.helper";
import { computeGarageCaseEntrySummary } from "../garageCaseEntrySummary.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryCustomerPayer } from "./GarageCaseEntryCustomerPayer";
import { GarageCaseEntryPayers } from "./GarageCaseEntryPayers";
import { GarageCaseEntryTotalsRow } from "./GarageCaseEntryTotalsRow";

export interface GarageCaseEntryTotalsProps {
  record: GarageCaseDetail;
  /** Có bản nháp và `onChange` là đang sửa. */
  draft?: GarageCaseQuoteDraft;
  errors?: readonly GarageCaseQuoteKey[];
  /** Tổng hạng mục trước thuế và sau thuế. */
  preTaxAmount: number;
  linesWithTax: number;
  /** Đang xuất hóa đơn: hiện dòng tiền thuế. */
  showTax: boolean;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/**
 * Khối tổng cuối cột Thông tin báo giá: tổng hạng mục, chiết khấu, tiền thuế, tổng thanh toán. Xe bảo hiểm có thêm
 * hai khung Bảo hiểm trả và Khách hàng trả (`GarageCaseEntryPayers`); xe thường có Nội bộ thanh toán thì có khung Khách hàng trả.
 */
export function GarageCaseEntryTotals({
  record,
  draft,
  errors = [],
  preTaxAmount,
  linesWithTax,
  showTax,
  onChange,
}: GarageCaseEntryTotalsProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.${key}`, fallback);
  const editable = Boolean(draft && onChange);
  const values =
    (editable ? draft : undefined) ?? createGarageCaseQuoteDraft(record);
  const s = computeGarageCaseEntrySummary(
    record,
    values,
    preTaxAmount,
    linesWithTax,
  );
  const hasTax = showTax || s.totalTax > 0;
  const missingVatRate =
    values.isInsuranceVehicle &&
    computeGarageCaseInsuranceFigures(
      record,
      values,
      preTaxAmount,
      linesWithTax,
    ).missingVatRate;

  return (
    <V2Stack
      gap="none"
      className="mt-3 border-t border-border pt-2"
      data-testid="garage-case-entry-totals"
    >
      {missingVatRate && (
        <V2AlertBanner>
          {k(
            "insuranceSection.missingVatRate",
            "Chưa tải được thuế suất VAT nên các số sau thuế đang thiếu thuế.",
          )}
        </V2AlertBanner>
      )}
      <GarageCaseEntryTotalsRow
        label={k("linesTotal", "Tổng hạng mục")}
        value={formatQuoteNumber(preTaxAmount)}
      />
      {s.discount > 0 && (
        <>
          <GarageCaseEntryTotalsRow
            label={k("quote.discount", "Chiết khấu phiếu")}
            value={`-${formatQuoteNumber(s.discount)}`}
          />
          <GarageCaseEntryTotalsRow
            label={k("afterDiscountLabel", "Sau chiết khấu (trước VAT)")}
            value={formatQuoteNumber(s.afterDiscount)}
          />
        </>
      )}
      {hasTax && (
        <GarageCaseEntryTotalsRow
          label={k("columns.taxAmount", "Tiền thuế")}
          value={formatQuoteNumber(s.totalTax)}
        />
      )}
      <GarageCaseEntryTotalsRow
        strong
        label={k("grandTotal", "Tổng thanh toán")}
        value={formatQuoteNumber(s.grandTotal)}
      />
      {values.isInsuranceVehicle && (
        <GarageCaseEntryPayers
          values={values}
          summary={s}
          errors={errors}
          hasTax={hasTax}
          onChange={editable ? onChange : undefined}
        />
      )}
      {!values.isInsuranceVehicle && s.internalPaid > 0 && (
        <GarageCaseEntryCustomerPayer summary={s} hasTax={hasTax} />
      )}
    </V2Stack>
  );
}
