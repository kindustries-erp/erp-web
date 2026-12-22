import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";

/** Mở hóa đơn khác chồng lên drawer đang xem, kiểm quyền xem trước khi mở. */
export const openInvoiceDocument = (id: string): void => {
  useV2GlobalDocumentDrawerStore
    .getState()
    .openGlobalDocument({ docType: "invoice", recordId: id });
};
