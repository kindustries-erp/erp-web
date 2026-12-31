import * as React from "react";
import type { GarageCaseDetail } from "../../../cases";
import { computeGarageCaseInvoiceSplit } from "../garageCaseEntryInvoice.helper";
import { sumGarageEntryLinesTotals } from "../garageCaseEntryLines.helper";
import type { GarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import {
  applyGarageCaseTaxRate,
  garageCaseCommonTaxRate,
  shouldAskGarageCaseTax,
} from "../garageCaseEntryTax.helper";
import type { GarageCaseEntryForm } from "./GarageCaseEntryView.type";
import { GarageCaseInvoiceTaxModal } from "./GarageCaseInvoiceTaxModal";

/**
 * Chặn mọi đường bật "Xuất hóa đơn" (ô tick, công tắc Xe bảo hiểm) khi bảng chưa đủ thuế: giữ thay đổi lại,
 * hỏi thuế suất, xác nhận thì ghi báo giá cùng thuế của mọi dòng trong một lần.
 */
export function useGarageCaseInvoiceTax(
  record: GarageCaseDetail,
  form?: GarageCaseEntryForm,
) {
  const [pending, setPending] = React.useState<GarageCaseQuoteDraft | null>(
    null,
  );
  if (!form) return { form: undefined, modal: null };

  const { quote, lines } = form.draft;
  const totalOf = (rate: number | null) => {
    const totals = sumGarageEntryLinesTotals(
      record.services,
      rate === null ? lines : applyGarageCaseTaxRate(lines, rate),
    );
    if (totals.beforeTax === 0) return 0;
    return computeGarageCaseInvoiceSplit(
      record,
      quote,
      totals.beforeTax,
      totals.withTax,
      false,
    ).customer.afterTax;
  };

  return {
    form: {
      ...form,
      onQuoteChange: (next: GarageCaseQuoteDraft) =>
        shouldAskGarageCaseTax(form.draft, next, record)
          ? setPending(next)
          : form.onQuoteChange(next),
    },
    modal: pending && (
      <GarageCaseInvoiceTaxModal
        initialRate={
          garageCaseCommonTaxRate(lines) ?? record.defaultVatRate ?? null
        }
        totalOf={totalOf}
        onClose={() => setPending(null)}
        onConfirm={(rate) => {
          form.onQuoteAndLinesChange(
            pending,
            applyGarageCaseTaxRate(lines, rate),
          );
          setPending(null);
        }}
      />
    ),
  };
}
