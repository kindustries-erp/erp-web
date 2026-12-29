import { V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import {
  applyCustomerPreTaxChange,
  applyDeductionChange,
  applyInsurerPreTaxChange,
  computeGarageCaseEntrySummary,
} from "../garageCaseEntrySummary.helper";
import "../garageCaseEntry.locale";
import {
  GarageCaseEntryTotalsInput,
  GarageCaseEntryTotalsRow,
} from "./GarageCaseEntryTotalsRow";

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

const money = (value: string | number | null) =>
  typeof value === "number" ? value : null;

/**
 * Khối tổng cuối cột Thông tin báo giá: tổng hạng mục, chiết khấu, tiền thuế, tổng thanh toán. Xe bảo hiểm có thêm
 * miễn thường, chế tài và phần bảo hiểm/khách trả; ô nhập là số trước thuế, số sau thuế nằm ngay dưới.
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
  const split = [s.afterDiscount, s.insurerRate, s.fromKgara] as const;

  const amount = (
    label: string,
    value: number | null,
    key: GarageCaseQuoteKey | undefined,
    apply: (next: number | null) => GarageCaseQuoteDraft,
  ) =>
    editable ? (
      <GarageCaseEntryTotalsInput
        label={label}
        value={value}
        error={Boolean(key && errors.includes(key))}
        onChange={(next) => onChange?.(apply(next))}
      />
    ) : (
      formatQuoteNumber(value ?? 0)
    );

  const deduction = (
    key: "deductibleAmount" | "penaltyAmount",
    label: string,
    hint: string,
  ) => (
    <GarageCaseEntryTotalsRow
      label={label}
      hint={hint}
      value={amount(label, money(values[key]), key, (next) =>
        applyDeductionChange(values, key, next, ...split),
      )}
    />
  );
  const insurerLabel = k("insurerPayLabel", "Bảo hiểm trả");
  const customerLabel = k("customerPayLabel", "Khách hàng trả");
  const afterTax = (value: number) => (
    <V2Text variant="caption" color="muted" className="text-right tabular-nums">
      {`${k("afterTaxCaption", "Sau thuế")}: ${formatQuoteNumber(value)}`}
    </V2Text>
  );

  return (
    <V2Stack
      gap="none"
      className="mt-3 border-t border-border pt-2"
      data-testid="garage-case-entry-totals"
    >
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
      {(showTax || s.totalTax > 0) && (
        <GarageCaseEntryTotalsRow
          label={k("columns.taxAmount", "Tiền thuế")}
          value={formatQuoteNumber(s.totalTax)}
        />
      )}
      <GarageCaseEntryTotalsRow
        strong
        label={k("grandTotal", "Tổng thanh toán")}
        value={formatQuoteNumber(s.totalWithTax)}
      />
      {values.isInsuranceVehicle && (
        <V2Stack gap="none" className="mt-2 border-t border-border pt-2">
          {deduction(
            "deductibleAmount",
            k("insuranceSection.deductibleLabel", "Miễn thường (KH chịu)"),
            k(
              "summaryFormulas.deductible",
              "Khách hàng tự trả theo hợp đồng BH (trước thuế)",
            ),
          )}
          {deduction(
            "penaltyAmount",
            k("insuranceSection.penaltyLabel", "Giảm trừ / Chế tài (KH chịu)"),
            k(
              "summaryFormulas.penalty",
              "Phần BH từ chối/chế tài, khách hàng chịu (trước thuế)",
            ),
          )}
          <GarageCaseEntryTotalsRow
            label={insurerLabel}
            hint={
              s.fromKgara
                ? k(
                    "summaryFormulas.insurerKgara",
                    "Số liệu theo phân bổ đã lưu",
                  )
                : t("v2.garageCaseEntry.summaryFormulas.insurerAuto", {
                    defaultValue:
                      "Sau CK − Miễn thường − Chế tài (× thuế {{rate}}%)",
                    rate: s.insurerRate,
                  })
            }
            value={amount(
              insurerLabel,
              s.insurerPreTax,
              "insurerReceivableAmount",
              (next) => applyInsurerPreTaxChange(values, next, ...split),
            )}
          />
          {afterTax(s.insurerAfterTax)}
          <GarageCaseEntryTotalsRow
            label={customerLabel}
            hint={k(
              "summaryFormulas.customer",
              "Tổng thanh toán − Bảo hiểm trả",
            )}
            value={amount(customerLabel, s.customerPreTax, undefined, (next) =>
              applyCustomerPreTaxChange(values, next, ...split),
            )}
          />
          {afterTax(s.customerAfterTax)}
        </V2Stack>
      )}
    </V2Stack>
  );
}
