import type { InvoiceRow } from "../../../domain/invoice.types";

export interface V2InvoiceNoCellProps {
  invoice: Pick<
    InvoiceRow,
    "id" | "invoiceNo" | "serialNo" | "taxInvoiceStatus" | "relations"
  >;
  onOpen: () => void;
  /** Mở hóa đơn gốc, điều chỉnh hoặc thay thế */
  onOpenRelated?: (id: string) => void;
}
