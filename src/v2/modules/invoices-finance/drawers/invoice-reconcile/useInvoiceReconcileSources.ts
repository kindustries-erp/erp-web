import {
  useFinanceReconciliationAccess,
  type CASHFLOW_SOURCE_RESOURCE,
} from "@/v2/core/cashflow-vouchers";

export type InvoiceReconcileSource = keyof typeof CASHFLOW_SOURCE_RESOURCE;

/** Nguồn dòng tiền người dùng đối soát được với hóa đơn, ngân hàng trước. */
export function useInvoiceReconcileSources(): InvoiceReconcileSource[] {
  const canReconcile = useFinanceReconciliationAccess();
  return (["BANK", "CASH"] as const).filter(canReconcile);
}
