import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import type {
  GarageCaseQuoteDraft,
  GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageEntryLineColumn } from "./GarageCaseEntryLines.columns";
import {
  GarageCaseEntrySummaryRow,
  SummaryNumInput,
} from "./GarageCaseEntrySummaryRow";
import {
  applyCustomerPreTaxChange,
  applyDeductionChange,
  applyInsurerPreTaxChange,
  type GarageCaseSummaryFigures,
} from "./garageCaseEntrySummaryTable.helper";

export function GarageCaseEntrySummaryInsuranceRows({
  cols,
  values,
  s,
  editable,
  quoteErrors,
  onQuoteChange,
}: {
  cols: GarageEntryLineColumn[];
  values: GarageCaseQuoteDraft;
  s: GarageCaseSummaryFigures;
  editable: boolean;
  quoteErrors: readonly GarageCaseQuoteKey[];
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
}) {
  const { t } = useV2Translation();
  const C = GarageEntryLineColumn;
  const dedLabel = t(
    "v2.garageCaseEntry.insuranceSection.deductibleLabel",
    "Miễn thường (KH chịu)",
  );
  const penLabel = t(
    "v2.garageCaseEntry.insuranceSection.penaltyLabel",
    "Giảm trừ / Chế tài (KH chịu)",
  );
  const custLabel = t("v2.garageCaseEntry.customerPayLabel", "Khách hàng trả");
  const insLabel = t("v2.garageCaseEntry.insurerPayLabel", "Bảo hiểm trả");

  return (
    <>
      <GarageCaseEntrySummaryRow
        cols={cols}
        label={dedLabel}
        sign="-"
        accent="deduction"
        formula={t(
          "v2.garageCaseEntry.summaryFormulas.deductible",
          "Khách hàng tự trả theo hợp đồng BH (trước thuế)",
        )}
        cells={{
          [C.AMOUNT]: editable ? (
            <SummaryNumInput
              ariaLabel={dedLabel}
              val={
                typeof values.deductibleAmount === "number"
                  ? values.deductibleAmount
                  : null
              }
              onChange={(v) =>
                onQuoteChange?.(
                  applyDeductionChange(
                    values,
                    "deductibleAmount",
                    v,
                    s.afterDiscount,
                    s.insurerRate,
                    s.fromKgara,
                  ),
                )
              }
              error={quoteErrors.includes("deductibleAmount")}
            />
          ) : (
            formatQuoteNumber(
              typeof values.deductibleAmount === "number"
                ? values.deductibleAmount
                : 0,
            )
          ),
        }}
      />
      <GarageCaseEntrySummaryRow
        cols={cols}
        label={penLabel}
        sign="-"
        accent="deduction"
        formula={t(
          "v2.garageCaseEntry.summaryFormulas.penalty",
          "Phần BH từ chối/chế tài, khách hàng chịu (trước thuế)",
        )}
        cells={{
          [C.AMOUNT]: editable ? (
            <SummaryNumInput
              ariaLabel={penLabel}
              val={
                typeof values.penaltyAmount === "number"
                  ? values.penaltyAmount
                  : null
              }
              onChange={(v) =>
                onQuoteChange?.(
                  applyDeductionChange(
                    values,
                    "penaltyAmount",
                    v,
                    s.afterDiscount,
                    s.insurerRate,
                    s.fromKgara,
                  ),
                )
              }
              error={quoteErrors.includes("penaltyAmount")}
            />
          ) : (
            formatQuoteNumber(
              typeof values.penaltyAmount === "number"
                ? values.penaltyAmount
                : 0,
            )
          ),
        }}
      />
      <GarageCaseEntrySummaryRow
        cols={cols}
        label={custLabel}
        sign="="
        accent="customer"
        formula={t(
          "v2.garageCaseEntry.summaryFormulas.customer",
          "Tổng thanh toán − Bảo hiểm trả",
        )}
        cells={{
          [C.AMOUNT]: editable ? (
            <SummaryNumInput
              ariaLabel={custLabel}
              val={s.customerPreTax}
              onChange={(v) =>
                onQuoteChange?.(
                  applyCustomerPreTaxChange(
                    values,
                    v,
                    s.afterDiscount,
                    s.insurerRate,
                    s.fromKgara,
                  ),
                )
              }
            />
          ) : (
            formatQuoteNumber(s.customerPreTax)
          ),
          [C.TAX_RATE]: s.fromKgara ? "—" : `${s.insurerRate}%`,
          [C.TAX_AMOUNT]: s.fromKgara ? "—" : formatQuoteNumber(s.customerTax),
          [C.AFTER_TAX_AMOUNT]: formatQuoteNumber(s.customerAfterTax),
        }}
      />
      <GarageCaseEntrySummaryRow
        cols={cols}
        label={insLabel}
        sign="="
        accent="insurer"
        formula={
          s.fromKgara
            ? t(
                "v2.garageCaseEntry.summaryFormulas.insurerKgara",
                "Số liệu theo phân bổ đã lưu",
              )
            : t("v2.garageCaseEntry.summaryFormulas.insurerAuto", {
                defaultValue:
                  "Sau CK − Miễn thường − Chế tài (× thuế {{rate}}%)",
                rate: s.insurerRate,
              })
        }
        cells={{
          [C.AMOUNT]: editable ? (
            <SummaryNumInput
              ariaLabel={insLabel}
              val={s.insurerPreTax}
              onChange={(v) =>
                onQuoteChange?.(
                  applyInsurerPreTaxChange(
                    values,
                    v,
                    s.afterDiscount,
                    s.insurerRate,
                    s.fromKgara,
                  ),
                )
              }
              error={quoteErrors.includes("insurerReceivableAmount")}
            />
          ) : (
            formatQuoteNumber(s.insurerPreTax)
          ),
          [C.TAX_RATE]: s.fromKgara ? "—" : `${s.insurerRate}%`,
          [C.TAX_AMOUNT]: s.fromKgara ? "—" : formatQuoteNumber(s.insurerTax),
          [C.AFTER_TAX_AMOUNT]: formatQuoteNumber(s.insurerAfterTax),
        }}
      />
    </>
  );
}
