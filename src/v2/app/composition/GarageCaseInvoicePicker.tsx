import type { GarageInvoicePickerProps } from "@/v2/core/cases-garage";
import { V2InvoiceSelectionModal } from "@/v2/modules/finance-invoice";

/**
 * Hộp chọn hóa đơn để gắn vào phiếu dịch vụ garage. Danh sách hóa đơn thuộc module hóa đơn,
 * phiếu dịch vụ thuộc cases-garage; hai module không import nhau nên ghép ở tầng app.
 */
export function GarageCaseInvoicePicker({
  open,
  onClose,
  existingInvoiceIds,
  onSelect,
}: GarageInvoicePickerProps) {
  return (
    <V2InvoiceSelectionModal
      open={open}
      onClose={onClose}
      existingInvoiceIds={existingInvoiceIds}
      onSelect={(invoice) =>
        onSelect({
          id: invoice.id,
          invoiceNo: invoice.invoiceNo,
          direction: invoice.direction,
        })
      }
    />
  );
}
