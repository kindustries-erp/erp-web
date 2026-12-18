import * as React from "react";
import { useCanUpdateMiniViewDoc } from "@/v2/shared/context/miniViewPermissions";
import { LineItemSearchFieldProvider } from "@/v2/shared/context/LineItemSearchFieldContext";
import { V2ErpResource } from "@/v2/shared/types";

export const LazyGarageCaseGlobalDrawer = React.lazy(() =>
  Promise.all([
    import("@/v2/modules/cases-garage"),
    import("@/v2/modules/items-garage"),
    import("@/v2/app/composition/GarageCaseInvoicePicker"),
    import("@/v2/app/composition/GarageCaseSourceDocumentViewer"),
  ]).then(([cases, items, invoicePicker, sourceViewer]) => ({
    default: function GlobalGarageCaseDrawer({
      recordId,
      tabKey,
      onClose,
    }: {
      recordId: string;
      tabKey?: string;
      onClose: () => void;
    }) {
      return (
        <LineItemSearchFieldProvider value={items.GarageItemSearchField}>
          <cases.CasesGarageDetailDrawer
            caseId={recordId}
            openTab={
              tabKey === "financials"
                ? cases.GarageCaseDrawerTab.FINANCIALS
                : cases.GarageCaseDrawerTab.DETAIL
            }
            defaultLinkedDocsOpen={tabKey === "linkedDocs"}
            onClose={onClose}
            InvoicePicker={invoicePicker.GarageCaseInvoicePicker}
            SourceDocumentViewer={sourceViewer.GarageCaseSourceDocumentViewer}
          />
        </LineItemSearchFieldProvider>
      );
    },
  })),
);

export const LazyInvoiceGlobalDrawer = React.lazy(() =>
  import("@/v2/modules/invoices-finance").then((m) => ({
    default: function GlobalInvoiceDrawer({
      recordId,
      tabKey,
      onClose,
    }: {
      recordId: string;
      tabKey?: string;
      onClose: () => void;
    }) {
      const canEdit = useCanUpdateMiniViewDoc("invoice");
      const initialTab =
        tabKey === "items" || tabKey === "partner" || tabKey === "documents"
          ? tabKey
          : "info";
      return (
        <m.InvoiceDetailDrawerById
          invoiceId={recordId}
          open
          initialTab={initialTab}
          canEdit={canEdit}
          onClose={onClose}
        />
      );
    },
  })),
);

export const LazyCashflowGlobalDrawer = React.lazy(() =>
  import("@/v2/modules/cashflow-vouchers-garage").then((m) => ({
    default: function GlobalCashflowDrawer({
      recordId,
      tabKey,
      onClose,
    }: {
      recordId: string;
      tabKey?: string;
      onClose: () => void;
    }) {
      const canUpdate = useCanUpdateMiniViewDoc("cashflow_voucher");
      const [mode, setMode] = React.useState(m.GarageCashflowDrawerMode.VIEW);
      const initialTab =
        tabKey === "allocations"
          ? m.GarageCashflowDrawerTab.ALLOCATIONS
          : m.GarageCashflowDrawerTab.DETAIL;
      return (
        <m.GarageCashflowDrawer
          state={{ mode, recordId, initialTab }}
          canUpdate={canUpdate}
          onModeChange={(next) => setMode(next.mode)}
          onClose={onClose}
        />
      );
    },
  })),
);

export const LazyProcurementRequestGlobalDrawer = React.lazy(() =>
  Promise.all([
    import("@/v2/core/procurement"),
    import("@/v2/modules/garage-procurement-requests"),
  ]).then(([core, reqMod]) => ({
    default: function GlobalProcurementRequestDrawer({
      recordId,
      onClose,
    }: {
      recordId: string;
      onClose: () => void;
    }) {
      const canUpdate = useCanUpdateMiniViewDoc("procurement_request");
      return (
        <core.ProcurementRequestDrawer
          open
          documentId={recordId}
          mode="view"
          canUpdate={canUpdate}
          onClose={onClose}
          queryKey={reqMod.garageProcurementRequestsConfig.queryKey}
          api={reqMod.garageProcurementRequestsApi}
          branchOptional
          submitFromDrawer
          linesOptional
          headerRequired
          hideBranch
          attachments={reqMod.garageProcurementRequestsConfig.attachments}
          attachmentsRequired
        />
      );
    },
  })),
);

export const LazyProcurementOrderGlobalDrawer = React.lazy(() =>
  Promise.all([
    import("@/v2/core/procurement"),
    import("@/v2/modules/garage-procurement-orders"),
  ]).then(([core, orderMod]) => ({
    default: function GlobalProcurementOrderDrawer({
      recordId,
      onClose,
    }: {
      recordId: string;
      onClose: () => void;
    }) {
      const canUpdate = useCanUpdateMiniViewDoc("procurement_order");
      return (
        <core.ProcurementOrderDrawer
          open
          documentId={recordId}
          mode="view"
          canUpdate={canUpdate}
          onClose={onClose}
          queryKey={orderMod.garageProcurementOrdersConfig.queryKey}
          api={orderMod.garageProcurementOrdersApi}
          branchOptional
          invoicePicker
          itemCodeRequired
          requestPickerCollection={V2ErpResource.GARAGE_PROCUREMENT_REQUESTS}
        />
      );
    },
  })),
);

export const LazyCashflowManagementGlobalDrawer = React.lazy(() =>
  import("@/v2/modules/cashflow-vouchers-management").then((m) => ({
    default: function GlobalCashflowManagementDrawer({
      recordId,
      tabKey,
      onClose,
    }: {
      recordId: string;
      tabKey?: string;
      onClose: () => void;
    }) {
      const initialTab =
        tabKey === "netoff" || tabKey === "history" ? tabKey : "detail";
      return (
        <m.CashflowManagementDrawer
          recordId={recordId}
          initialTab={initialTab}
          onClose={onClose}
        />
      );
    },
  })),
);

export { LazyTraceabilityCanvasGlobalDrawer } from "./V2GlobalTraceabilityDrawer";
