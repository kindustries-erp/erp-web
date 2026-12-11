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
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { DrawerSection } from "@/v2/shared/components";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import {
  GarageCaseCustomerPanel,
  type GarageCaseOpenIntent,
} from "../components/garage-case-customer-panel";
import { GarageCaseFinancialsPanel } from "../components/garage-case-financials-panel";

interface PanelsInput {
  caseId: string;
  record?: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
  history?: DrawerAuditItem[];
  historyFailed: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  onSelectCase: (caseId: string, intent: GarageCaseOpenIntent) => void;
  QuoteLetterhead?: React.ComponentType;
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
  performance,
  history,
  historyFailed,
  onOpenDocument,
  onSelectCase,
  QuoteLetterhead,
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
