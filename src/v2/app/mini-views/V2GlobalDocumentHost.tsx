import * as React from "react";
import {
  useV2GlobalDocumentDrawerStore,
  type GlobalDocumentDrawerRequest,
} from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import {
  LazyCashflowGlobalDrawer,
  LazyCashflowManagementGlobalDrawer,
  LazyGarageCaseGlobalDrawer,
  LazyGarageStockVoucherGlobalDrawer,
  LazyInvoiceGlobalDrawer,
  LazyProcurementOrderGlobalDrawer,
  LazyProcurementRequestGlobalDrawer,
  LazyTraceabilityCanvasGlobalDrawer,
} from "./V2GlobalDocumentDrawers";

const GlobalDocumentSlot: React.FC<{
  doc: GlobalDocumentDrawerRequest;
  onClose: () => void;
}> = ({ doc, onClose }) => {
  React.useEffect(() => {
    if (doc.docType === "purchase_order" || doc.docType === "sales_order") {
      window.dispatchEvent(
        new CustomEvent("open_erp_document", {
          detail: {
            type:
              doc.docType === "purchase_order"
                ? "erp_purchase_order"
                : "erp_sales_order",
            id: doc.recordId,
          },
        }),
      );
      onClose();
    }
  }, [doc.docType, doc.recordId, onClose]);

  switch (doc.docType) {
    case "garage_case":
      return (
        <LazyGarageCaseGlobalDrawer
          recordId={doc.recordId}
          tabKey={doc.tabKey}
          onClose={onClose}
        />
      );
    case "invoice":
      return (
        <LazyInvoiceGlobalDrawer
          recordId={doc.recordId}
          tabKey={doc.tabKey}
          onClose={onClose}
        />
      );
    case "cashflow_voucher":
      return (
        <LazyCashflowGlobalDrawer
          recordId={doc.recordId}
          tabKey={doc.tabKey}
          onClose={onClose}
        />
      );
    case "cashflow_management":
      return (
        <LazyCashflowManagementGlobalDrawer
          recordId={doc.recordId}
          tabKey={doc.tabKey}
          onClose={onClose}
        />
      );
    case "procurement_request":
      return (
        <LazyProcurementRequestGlobalDrawer
          recordId={doc.recordId}
          onClose={onClose}
        />
      );
    case "procurement_order":
      return (
        <LazyProcurementOrderGlobalDrawer
          recordId={doc.recordId}
          onClose={onClose}
        />
      );
    case "garage_stock_voucher":
      return (
        <LazyGarageStockVoucherGlobalDrawer
          recordId={doc.recordId}
          tabKey={doc.tabKey}
          onClose={onClose}
        />
      );
    case "traceability_canvas":
      return (
        <LazyTraceabilityCanvasGlobalDrawer
          recordId={doc.recordId}
          extraProps={doc.extraProps}
          onClose={onClose}
        />
      );
    default:
      return null;
  }
};

/**
 * Host mở Full Drawer ở cấp app root cho mọi trang (không nhảy URL),
 * lazy-load drawer của từng phân hệ chỉ khi người dùng mở.
 */
export const V2GlobalDocumentHost: React.FC = () => {
  const openDocuments = useV2GlobalDocumentDrawerStore((s) => s.openDocuments);
  const closeGlobalDocument = useV2GlobalDocumentDrawerStore(
    (s) => s.closeGlobalDocument,
  );

  if (openDocuments.length === 0) return null;

  return (
    <React.Suspense fallback={null}>
      {openDocuments.map((doc) => (
        <GlobalDocumentSlot
          key={doc.slotId}
          doc={doc}
          onClose={() => closeGlobalDocument(doc.slotId)}
        />
      ))}
    </React.Suspense>
  );
};
