import type { InvoiceRow } from "../../../domain/invoice.types";

export interface V2InvoiceNoCellProps {
  invoice: Pick<
    InvoiceRow,
    | "id"
    | "invoiceNo"
    | "serialNo"
    | "relatedInvoiceNo"
    | "relatedSerialNo"
    | "taxInvoiceStatus"
  >;
  onOpen: () => void;
}
