import type { InvoiceRow } from "../../../domain/invoice.types";

export interface V2InvoiceNoCellProps {
  invoice: Pick<
    InvoiceRow,
    "id" | "invoiceNo" | "serialNo" | "taxInvoiceStatus" | "relations"
  >;
  onOpen: () => void;
  /** Hiện ký hiệu cạnh số; tắt khi bảng đã có cột Ký hiệu riêng (mặc định: bật) */
  showSerial?: boolean;
  /** Mở hóa đơn gốc, điều chỉnh hoặc thay thế */
  onOpenRelated?: (id: string) => void;
}
