export * from "./pages/InvoiceShapePage";
export type { GarageEinvoiceOverlayProps } from "./domain/einvoiceDraft.type";

/** Modal chọn hóa đơn để module khác ghép nối, qua tầng `v2/app/composition`. */
export {
  V2InvoiceSelectionModal,
  type InvoiceLinkDto,
} from "@/v2/core/invoices";
export { InvoiceDetailDrawerById } from "./drawers/InvoiceDetailDrawerById";
