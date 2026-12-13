import type * as React from "react";
import {
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryView,
  GarageCaseHistoryView,
  GarageQuoteCostStructure,
  type GarageCaseDetail,
  type GarageCaseEntryForm,
  type GarageCaseEntryRevertTarget,
  type GarageCaseDocumentRef,
  type GarageCaseDrawerPanels,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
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
}

/** Nội dung của từng tab trong drawer phiếu dịch vụ. */
export function buildGarageCaseDrawerPanels({
  caseId,
  record,
  performance,
  history,
  historyFailed,
  onOpenDocument,
  onSelectCase,
  entryForm,
  onRevert,
}: PanelsInput): GarageCaseDrawerPanels {
  return {
    entry: record ? (
      <GarageCaseEntryView
        record={record}
        form={entryForm}
        onRevert={onRevert}
        excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
        summaryExtra={<GarageQuoteCostStructure {...performance} />}
      />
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
