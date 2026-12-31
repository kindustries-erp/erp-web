import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import { computeGarageCasePayers } from "../garageCaseEntryPayers.helper";
import type {
  GarageCaseQuoteDraft,
  GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import {
  applyCustomerPreTaxChange,
  applyDeductionChange,
  applyInsurerPreTaxChange,
  type GarageCaseSummaryFigures,
} from "../garageCaseEntrySummary.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryPayer } from "./GarageCaseEntryPayer";
import { GarageCaseEntryTotalsInput } from "./GarageCaseEntryTotalsRow";

export interface GarageCaseEntryPayersProps {
  values: GarageCaseQuoteDraft;
  summary: GarageCaseSummaryFigures;
  errors: readonly GarageCaseQuoteKey[];
  /** Có dòng tiền thuế ở từng bên. */
  hasTax: boolean;
  /** Có là đang sửa: các khoản trước thuế thành ô nhập. */
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/** Ô chưa nhập thì để trống, không hiện 0. */
const money = (value: string | number | null) =>
  typeof value === "number" ? value : null;

/** Hai khung Bảo hiểm trả và Khách hàng trả của xe bảo hiểm; sửa ô nào thì các ô còn lại tính lại theo. */
export function GarageCaseEntryPayers({
  values,
  summary: s,
  errors,
  hasTax,
  onChange,
}: GarageCaseEntryPayersProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.${key}`, fallback);
  const { taxRate, insurer, customer } = computeGarageCasePayers(s, values);
  const split = [s.afterDiscount, taxRate, s.fromKgara] as const;

  // Gõ từng phím vào ô tổng của một bên: luôn chia lại từ miễn thường và chế tài lúc bấm vào ô, để chữ số đầu
  // (nhỏ hơn miễn thường) không làm mất số miễn thường đã nhập.
  const [focusedValues, setFocusedValues] =
    React.useState<GarageCaseQuoteDraft | null>(null);
  const splitBase = focusedValues ?? values;

  const amount = (
    label: string,
    value: number | null,
    key: GarageCaseQuoteKey | undefined,
    apply: (next: number | null) => GarageCaseQuoteDraft,
  ) =>
    onChange ? (
      <GarageCaseEntryTotalsInput
        label={label}
        value={value}
        error={Boolean(key && errors.includes(key))}
        onChange={(next) => onChange(apply(next))}
        onFocus={() => setFocusedValues(values)}
        onBlur={() => setFocusedValues(null)}
      />
    ) : (
      formatQuoteNumber(value ?? 0)
    );
  const deduction = (
    key: "deductibleAmount" | "penaltyAmount",
    label: string,
    hint: string,
  ) => ({
    label,
    hint,
    value: amount(label, money(values[key]), key, (next) =>
      applyDeductionChange(values, key, next, ...split),
    ),
  });
  const tax = (value: number) =>
    hasTax
      ? [
          {
            label: k("columns.taxAmount", "Tiền thuế"),
            value: formatQuoteNumber(value),
          },
        ]
      : [];

  const insurerLabel = k("insurerPayLabel", "Bảo hiểm trả");
  const customerLabel = k("customerPayLabel", "Khách hàng trả");
  const preTaxLabel = k("payers.preTax", "Trước thuế");

  return (
    <>
      <GarageCaseEntryPayer
        data-testid="garage-case-entry-insurer-pays"
        title={insurerLabel}
        items={[
          {
            label: preTaxLabel,
            hint: s.fromKgara
              ? k("summaryFormulas.insurerKgara", "Số liệu theo phân bổ đã lưu")
              : k(
                  "summaryFormulas.insurerAuto",
                  "Sau chiết khấu − Miễn thường − Chế tài",
                ),
            value: amount(
              insurerLabel,
              insurer.preTax,
              "insurerReceivableAmount",
              (next) => applyInsurerPreTaxChange(splitBase, next, ...split),
            ),
          },
          ...tax(insurer.tax),
        ]}
        totalLabel={k("payers.insurerTotal", "Tổng bảo hiểm trả")}
        total={insurer.total}
      />
      <GarageCaseEntryPayer
        data-testid="garage-case-entry-customer-pays"
        title={customerLabel}
        items={[
          deduction(
            "deductibleAmount",
            k("payers.deductible", "Miễn thường"),
            k(
              "summaryFormulas.deductible",
              "Khách hàng tự trả theo hợp đồng BH (trước thuế)",
            ),
          ),
          deduction(
            "penaltyAmount",
            k("payers.penalty", "Giảm trừ / Chế tài"),
            k(
              "summaryFormulas.penalty",
              "Phần BH từ chối/chế tài, khách hàng chịu (trước thuế)",
            ),
          ),
          ...(customer.difference !== 0
            ? [
                {
                  label: k("payers.difference", "Chênh lệch"),
                  hint: k(
                    "payers.differenceHint",
                    "Phần khách trả đã lưu nằm ngoài Miễn thường và Chế tài (trước thuế)",
                  ),
                  value: formatQuoteNumber(customer.difference),
                },
              ]
            : []),
          ...(s.internalPaid > 0
            ? [
                {
                  label: k("payers.internal", "Trừ: Nội bộ thanh toán"),
                  value: formatQuoteNumber(s.internalPaid),
                  subtract: true,
                },
              ]
            : []),
          {
            label: preTaxLabel,
            subtotal: true,
            // Số nhập là phần khách thực trả: cộng lại nội bộ thanh toán để ra miễn thường và chế tài.
            value: amount(customerLabel, customer.preTax, undefined, (next) =>
              applyCustomerPreTaxChange(
                splitBase,
                (next ?? 0) + s.internalPaid,
                ...split,
              ),
            ),
          },
          ...tax(customer.tax),
        ]}
        totalLabel={k("payers.customerTotal", "Tổng khách hàng trả")}
        totalHint={k(
          "summaryFormulas.customer",
          "Tổng thanh toán − Bảo hiểm trả − Nội bộ thanh toán",
        )}
        total={customer.total}
      />
    </>
  );
}
