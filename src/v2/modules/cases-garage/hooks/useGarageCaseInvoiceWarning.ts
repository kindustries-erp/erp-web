import * as React from "react";
import {
  garageCaseInternalPaid,
  savedGarageCaseInternalPaid,
  type GarageCaseDetail,
  type GarageCaseQuoteDraft,
} from "@/v2/core/cases-garage";

/** Phiếu đã có hóa đơn bán ra mà lần lưu này đổi Nội bộ thanh toán: số khách trả sẽ lệch hóa đơn. */
export const needsGarageCaseInvoiceWarning = (
  record: GarageCaseDetail,
  quote: GarageCaseQuoteDraft,
): boolean =>
  (record.linkedInvoiceOutCount ?? 0) > 0 &&
  garageCaseInternalPaid(quote) !== savedGarageCaseInternalPaid(record);

/** Hỏi trước khi lưu; `ask` trả về true khi người dùng vẫn muốn lưu. */
export function useGarageCaseInvoiceWarning() {
  const [resolver, setResolver] = React.useState<{
    resolve: (confirmed: boolean) => void;
  } | null>(null);
  const answer = (confirmed: boolean) => {
    resolver?.resolve(confirmed);
    setResolver(null);
  };
  return {
    ask: () =>
      new Promise<boolean>((resolve) => {
        setResolver({ resolve });
      }),
    invoiceWarning: {
      open: resolver !== null,
      onConfirm: () => answer(true),
      onCancel: () => answer(false),
    },
  };
}
