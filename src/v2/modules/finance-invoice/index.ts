export * from "./pages/InvoiceShapePage";

/** Modal chọn hóa đơn để module khác ghép nối, qua tầng `v2/app/composition`. */
export { V2InvoiceSelectionModal } from "./components/organisms/invoice-link-selection";
export type { InvoiceLinkDto } from "./api/linkSources/linkSourceDto";
export { InvoiceDetailDrawerById } from "./drawers/InvoiceDetailDrawerById";
