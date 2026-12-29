import { receiptLineInvoiceStatus } from "../../../domain/receiptInvoice";
import { ReceiptInvoiceStatusBadge } from "../../molecules/receipt-invoice-status-badge";
import type { LineColumnRenderContext } from "./GoodsReceiptLinesTable.type";

/** Trạng thái hóa đơn của dòng, chỉ đọc: phần mềm tự khớp hoặc kế toán chọn, thủ kho không phải khai */
export function GoodsReceiptInvoiceCell({
  line,
}: Pick<LineColumnRenderContext, "line">) {
  return (
    <ReceiptInvoiceStatusBadge
      status={receiptLineInvoiceStatus(line)}
      size="sm"
    />
  );
}
