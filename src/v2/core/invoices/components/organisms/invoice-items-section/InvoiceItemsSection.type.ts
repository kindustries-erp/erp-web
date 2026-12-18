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
}

export interface InvoiceItemsSectionProps {
  invoice: InvoiceRow;
  state: InvoiceItemsState;
}
