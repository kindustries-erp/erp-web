import type * as React from "react";
import {
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryView,
  GarageCaseHistoryView,
  type GarageCaseDetail,
  type GarageCaseEntryForm,
  type GarageCaseEntryRevertTarget,
  type GarageCaseDocumentRef,
  type GarageCaseDrawerPanels,
} from "@/v2/core/cases-garage";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import {
  GarageCaseCustomerPanel,
  type GarageCaseOpenIntent,
} from "../components/garage-case-customer-panel";
import { GarageCaseFinancialsPanel } from "../components/garage-case-financials-panel";
import { GarageCaseStockIssuePanel } from "../components/garage-case-stock-issue-panel";

interface PanelsInput {
  caseId: string;
  record?: GarageCaseDetail;
  history?: DrawerAuditItem[];
  historyFailed: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  onSelectCase: (caseId: string, intent: GarageCaseOpenIntent) => void;
  /** Bản nháp nhập liệu khi đang sửa. */
  entryForm?: GarageCaseEntryForm;
  onRevert?: (target: GarageCaseEntryRevertTarget) => void;
  /** Phần phụ đặt vào lưới tab Chi tiết: `top` cạnh hàng đầu, `bottom` cạnh hàng dưới hạng mục, `footer` hàng cuối. */
  entryAside?: {
    top?: React.ReactNode;
    bottom?: React.ReactNode;
    footer?: React.ReactNode;
  };
}

/** Nội dung của từng tab trong drawer phiếu dịch vụ. */
export function buildGarageCaseDrawerPanels({
  caseId,
  record,
  history,
  historyFailed,
  onOpenDocument,
  onSelectCase,
  entryForm,
  onRevert,
  entryAside,
}: PanelsInput): GarageCaseDrawerPanels {
  return {
    entry: record ? (
      <GarageCaseEntryView
        record={record}
        form={entryForm}
        onRevert={onRevert}
        excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
        topAside={entryAside?.top}
        bottomAside={entryAside?.bottom}
        footer={
          record.stockIssue ? (
            <>
              <GarageCaseStockIssuePanel issue={record.stockIssue} />
              {entryAside?.footer}
            </>
          ) : (
            entryAside?.footer
          )
        }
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
