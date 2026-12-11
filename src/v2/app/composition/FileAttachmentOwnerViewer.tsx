import { CalendarEventDetailDrawerById } from "@/v2/modules/calendar-events-management";
import type { FileAttachmentOwnerViewerProps } from "@/v2/modules/file-attachments-management";
import { InvoiceDetailDrawerById } from "@/v2/modules/invoices-finance";

/**
 * Mở chi tiết phiếu / chứng từ sở hữu tệp đính kèm bằng drawer V2 của module tương ứng.
 * Các module không import nhau nên ghép ở tầng app.
 */
export function FileAttachmentOwnerViewer({
  ownerType,
  ownerId,
  onClose,
}: FileAttachmentOwnerViewerProps) {
  switch (ownerType) {
    case "INVOICE":
      return (
        <InvoiceDetailDrawerById invoiceId={ownerId} open onClose={onClose} />
      );
    case "CALENDAR_EVENT":
      return (
        <CalendarEventDetailDrawerById
          eventId={ownerId}
          open
          onClose={onClose}
        />
      );
    default:
      return null;
  }
}
