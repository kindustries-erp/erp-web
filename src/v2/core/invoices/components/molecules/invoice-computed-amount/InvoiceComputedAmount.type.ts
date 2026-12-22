import type { ReactNode } from "react";
import type { InvoiceComputedField } from "../../../domain/invoice.types";

export interface InvoiceComputedAmountProps {
  /** Số đã định dạng */
  value: ReactNode;
  field: InvoiceComputedField;
  /** Hóa đơn gốc không ghi số này, hệ thống tự tính */
  computed?: boolean;
}
