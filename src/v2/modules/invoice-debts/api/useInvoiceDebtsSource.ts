import * as React from "react";
import { createInvoiceDebtsApi, invoiceDebtsV2Api } from "./invoiceDebtsApi";

/** Chi nhánh mà phần công nợ sổ cái đang khóa khi nhúng; `null` là theo trang. */
export const InvoiceDebtsBranchContext = React.createContext<string | null>(
  null,
);

/** Client và khóa cache theo chi nhánh đang khóa: cache của phần nhúng tách khỏi trang riêng. */
export function useInvoiceDebtsSource() {
  const branchId = React.useContext(InvoiceDebtsBranchContext);
  return React.useMemo(
    () => ({
      api: branchId ? createInvoiceDebtsApi(branchId) : invoiceDebtsV2Api,
      keyOf: (key: readonly unknown[]): readonly unknown[] =>
        branchId ? [...key, { branchId }] : key,
    }),
    [branchId],
  );
}
