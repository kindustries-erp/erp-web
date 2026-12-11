import type { GarageSourceDocumentViewerProps } from "@/v2/core/cases-garage";
import {
  BankTransactionDetailDrawer,
  CashTransactionDetailDrawer,
} from "@/v2/modules/bank-statements";
import { InvoiceDetailDrawerById } from "@/v2/modules/invoices-finance";

/**
 * Mở chứng từ gốc của phiếu dịch vụ garage bằng drawer V2 của module sở hữu: hóa đơn (kèm PDF
 * đính kèm) hoặc giao dịch ngân hàng, tiền mặt. Các module không import nhau nên ghép ở tầng app.
 */
export function GarageCaseSourceDocumentViewer({
  document,
  onClose,
}: GarageSourceDocumentViewerProps) {
  switch (document.kind) {
    case "INVOICE":
      return (
        <InvoiceDetailDrawerById
          invoiceId={document.id}
          open
          onClose={onClose}
        />
      );
    case "CASH_TXN":
      return (
        <CashTransactionDetailDrawer
          isOpen
          onClose={onClose}
          transactionId={document.id}
        />
      );
    default:
      return (
        <BankTransactionDetailDrawer
          isOpen
          onClose={onClose}
          transactionId={document.id}
        />
      );
  }
}
