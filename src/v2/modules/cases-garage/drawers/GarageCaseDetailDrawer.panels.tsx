import type * as React from "react";
import {
  GarageCaseEntryView,
  GarageCaseHistoryView,
  GarageQuoteCostStructure,
  GarageQuoteDocument,
  type GarageCaseDetail,
  type GarageCaseEntryForm,
  type GarageCaseEntryRevertTarget,
  type GarageCaseDocumentRef,
  type GarageCaseDrawerPanels,
  type GarageInvoicePickerProps,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { DrawerSection } from "@/v2/shared/components";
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
  editing?: boolean;
  performance: GarageCasePerformanceProps;
  history?: DrawerAuditItem[];
  historyFailed: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  onSelectCase: (caseId: string, intent: GarageCaseOpenIntent) => void;
  QuoteLetterhead?: React.ComponentType;
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  /** Bản nháp nhập liệu khi đang sửa. */
  entryForm?: GarageCaseEntryForm;
  onRevert?: (target: GarageCaseEntryRevertTarget) => void;
  /** Tiêu đề section bọc phiếu báo giá. */
  quoteTitle: string;
}

/** Nội dung của từng tab và chế độ xem trong drawer phiếu dịch vụ. */
export function buildGarageCaseDrawerPanels({
  caseId,
  record,
  editing,
  performance,
  history,
  historyFailed,
  onOpenDocument,
  onSelectCase,
  QuoteLetterhead,
  InvoicePicker,
  entryForm,
  onRevert,
  quoteTitle,
}: PanelsInput): GarageCaseDrawerPanels {
  return {
    entry: record ? (
      <GarageCaseEntryView
        record={record}
        form={entryForm}
        onRevert={onRevert}
      />
    ) : null,
    quote: record ? (
      <DrawerSection collapsible title={quoteTitle}>
        <GarageQuoteDocument
          record={record}
          letterhead={QuoteLetterhead ? <QuoteLetterhead /> : null}
        >
          <GarageQuoteCostStructure {...performance} />
        </GarageQuoteDocument>
      </DrawerSection>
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
        editing={editing}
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
