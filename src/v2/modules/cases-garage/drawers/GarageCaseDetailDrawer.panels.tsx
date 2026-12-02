import type * as React from "react";
import {
  GarageCaseHistoryView,
  GarageQuoteCostStructure,
  GarageQuoteDocument,
  type GarageCaseDetail,
  type GarageCaseDocumentRef,
  type GarageCaseDrawerPanels,
  type GarageInvoicePickerProps,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import {
  GarageCaseCustomerPanel,
  type GarageCaseOpenIntent,
} from "../components/garage-case-customer-panel";
import { GarageCaseFinancialsPanel } from "../components/garage-case-financials-panel";
import { GarageCaseLinkedDocsPanel } from "../components/garage-case-linked-docs-panel";

interface PanelsInput {
  caseId: string;
  record?: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
  history?: DrawerAuditItem[];
  historyFailed: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  onSelectCase: (caseId: string, intent: GarageCaseOpenIntent) => void;
  QuoteLetterhead?: React.ComponentType;
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
}

/** Nội dung của từng tab và chế độ xem trong drawer phiếu dịch vụ. */
export function buildGarageCaseDrawerPanels({
  caseId,
  record,
  performance,
  history,
  historyFailed,
  onOpenDocument,
  onSelectCase,
  QuoteLetterhead,
  InvoicePicker,
}: PanelsInput): GarageCaseDrawerPanels {
  return {
    quote: record ? (
      <GarageQuoteDocument
        record={record}
        letterhead={QuoteLetterhead ? <QuoteLetterhead /> : null}
      >
        <GarageQuoteCostStructure {...performance} />
      </GarageQuoteDocument>
    ) : null,
    financials: (
      <GarageCaseFinancialsPanel
        caseId={caseId}
        record={record}
        onOpenDocument={onOpenDocument}
      />
    ),
    linkedDocs: (
      <GarageCaseLinkedDocsPanel
        caseId={caseId}
        onOpenDocument={onOpenDocument}
        InvoicePicker={InvoicePicker}
      />
    ),
    customer: record ? (
      <GarageCaseCustomerPanel
        key={caseId}
        caseId={caseId}
        caseCode={record.caseCode}
        onSelectCase={onSelectCase}
      />
    ) : null,
    history: <GarageCaseHistoryView items={history} failed={historyFailed} />,
  };
}
