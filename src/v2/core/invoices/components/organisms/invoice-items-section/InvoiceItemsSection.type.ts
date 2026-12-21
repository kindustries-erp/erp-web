import type { InvoiceAdjustedLines } from "../../../domain/invoiceAdjustment.types";
import type {
  InvoiceLineItem,
  InvoiceRow,
} from "../../../domain/invoice.types";

/** Dữ liệu dòng hàng và trạng thái tải. `items` = `undefined` nghĩa là chưa có dữ liệu. */
export interface InvoiceItemsState {
  items?: InvoiceLineItem[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Dòng hàng sau các hóa đơn điều chỉnh đã ghép; không có điều chỉnh thì bỏ trống */
  adjusted?: InvoiceAdjustedLines;
  adjustedError?: string | null;
}

export interface InvoiceItemsSectionProps {
  invoice: InvoiceRow;
  state: InvoiceItemsState;
}
