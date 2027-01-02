export const FINANCE_RECONCILIATION_PATH = "/finance-reconciliation";

export interface FinanceReconciliationLink {
  sourceType: "BANK" | "CASH";
  dateFrom: string;
  dateTo: string;
  /** Sheet mở trước; bỏ trống là Theo sao kê. */
  sheet?: "statement" | "invoice";
}

/** Link trang đối soát dòng tiền với hóa đơn. Ở core để trang Hóa đơn mở được mà không phụ thuộc trang Sao kê. */
export const financeReconciliationUrl = ({
  sourceType,
  dateFrom,
  dateTo,
  sheet,
}: FinanceReconciliationLink) =>
  `${FINANCE_RECONCILIATION_PATH}?${new URLSearchParams({
    source: sourceType,
    from: dateFrom,
    to: dateTo,
    ...(sheet && { sheet }),
  })}`;

/** Mở trang đối soát ở tab trình duyệt riêng. */
export const openFinanceReconciliation = (link: FinanceReconciliationLink) => {
  window.open(financeReconciliationUrl(link), "_blank", "noopener");
};
