import type * as React from "react";
import {
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryLayout,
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
import { GarageCaseInvoiceLinesTab } from "../components/garage-case-invoice-lines-panel";
import type { GarageCaseInvoiceLinesState } from "../hooks/useGarageCaseInvoiceLines";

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
  /** Trạng thái tab Xuất hóa đơn (giữ ở drawer để nút chân drawer lưu được). */
  invoiceLines: GarageCaseInvoiceLinesState;
  /** Phần phụ đặt vào lưới tab Chi tiết: `top` cạnh hàng đầu, `bottom` cạnh hàng dưới hạng mục, `footer` hàng cuối. */
  entryAside?: {
    top?: React.ReactNode;
    bottom?: React.ReactNode;
    footer?: React.ReactNode;
  };
  /** `FIXED`: chỉ bảng Hạng mục cuộn; Phiếu xuất kho nằm ở cột phải nên không đặt ở cuối cột trái. */
  entryLayout?: GarageCaseEntryLayout;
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
  invoiceLines,
  entryLayout = GarageCaseEntryLayout.FLOW,
}: PanelsInput): GarageCaseDrawerPanels {
  const stockIssueBelow =
    record?.stockIssue && entryLayout !== GarageCaseEntryLayout.FIXED;
  return {
    entry: record ? (
      <GarageCaseEntryView
        record={record}
        form={entryForm}
        onRevert={onRevert}
        excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
        layout={entryLayout}
        topAside={entryAside?.top}
        bottomAside={entryAside?.bottom}
        footer={
          stockIssueBelow && record.stockIssue ? (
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
    invoiceLines: record ? (
      <GarageCaseInvoiceLinesTab record={record} lines={invoiceLines} />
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
