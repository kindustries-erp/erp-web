import React, { useEffect, useCallback } from "react";
import { ErpInvoiceStandaloneDrawer } from "@/modules/erp-invoices-core/components";
import { GarageCaseStandaloneDrawer } from "@/modules/garage/components/GarageCaseStandaloneDrawer";
import { PurchaseOrderStandaloneDrawer } from "@/modules/purchase-orders-core/components/PurchaseOrderStandaloneDrawer";
import { ErpSalesOrderStandaloneDrawer } from "@/modules/sales-orders-core/components/ErpSalesOrderStandaloneDrawer";
import { BankTransactionDetailDrawer } from "@/pages/finance/components/BankTransactionDetailDrawer";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";

interface OpenErpDocumentDetail {
  type:
    | "erp_invoice"
    | "garage_case"
    | "erp_purchase_order"
    | "purchase_order"
    | "erp_sales_order"
    | "sales_order"
    | "bank_transaction"
    | "bank_statement";
  id: string;
}

const getErpDocumentSlotIdentity = (doc: OpenErpDocumentDetail): string => {
  if (doc.type === "erp_purchase_order" || doc.type === "purchase_order") {
    return `po:${doc.id}`;
  }
  if (doc.type === "erp_sales_order" || doc.type === "sales_order") {
    return `so:${doc.id}`;
  }
  if (doc.type === "bank_transaction" || doc.type === "bank_statement") {
    return `bank:${doc.id}`;
  }
  return `${doc.type}:${doc.id}`;
};

export function GlobalErpDocumentOpener() {
  const { setDrawer, renderSlots } =
    useV2DockedDrawerSlots<OpenErpDocumentDetail>(getErpDocumentSlotIdentity);

  const handleOpenDoc = useCallback(
    (e: Event) => {
      const detail = (e as CustomEvent<OpenErpDocumentDetail>).detail;
      if (!detail || !detail.id) return;
      if (detail.type === "erp_invoice" || detail.type === "garage_case") {
        setDrawer({ type: detail.type, id: detail.id });
      } else if (
        detail.type === "erp_purchase_order" ||
        detail.type === "purchase_order"
      ) {
        if (window.location.pathname.includes("/erp-purchase-orders")) return;
        setDrawer({ type: detail.type, id: detail.id });
      } else if (
        detail.type === "erp_sales_order" ||
        detail.type === "sales_order"
      ) {
        if (window.location.pathname.includes("/erp-sales-orders")) return;
        setDrawer({ type: detail.type, id: detail.id });
      } else if (
        detail.type === "bank_transaction" ||
        detail.type === "bank_statement"
      ) {
        setDrawer({ type: detail.type, id: detail.id });
      }
    },
    [setDrawer],
  );

  useEffect(() => {
    window.addEventListener("open_erp_document", handleOpenDoc);
    return () => {
      window.removeEventListener("open_erp_document", handleOpenDoc);
    };
  }, [handleOpenDoc]);

  return (
    <>
      {renderSlots((doc, slot) => {
        if (doc.type === "erp_invoice") {
          return (
            <ErpInvoiceStandaloneDrawer
              isOpen
              invoiceId={doc.id}
              onClose={slot.close}
            />
          );
        }
        if (doc.type === "garage_case") {
          return (
            <GarageCaseStandaloneDrawer
              isOpen
              caseCode={doc.id}
              onClose={slot.close}
            />
          );
        }
        if (
          doc.type === "erp_purchase_order" ||
          doc.type === "purchase_order"
        ) {
          return (
            <PurchaseOrderStandaloneDrawer
              isOpen
              poId={doc.id}
              onClose={slot.close}
            />
          );
        }
        if (doc.type === "erp_sales_order" || doc.type === "sales_order") {
          return (
            <ErpSalesOrderStandaloneDrawer
              isOpen
              soId={doc.id}
              onClose={slot.close}
            />
          );
        }
        return (
          <BankTransactionDetailDrawer
            isOpen
            transactionId={doc.id}
            onClose={slot.close}
          />
        );
      })}
    </>
  );
}
