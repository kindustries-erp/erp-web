import type * as React from "react";
import {
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryView,
  GarageCaseHistoryView,
  GarageCaseWarningsSection,
  isGarageCaseEinvoiceEligible,
  type GarageCaseDetail,
  type GarageCaseEntryForm,
  type GarageCaseEntryRevertTarget,
  type GarageCaseEntryViewProps,
  type GarageCasePerformanceProps,
  type GarageCaseDocumentRef,
  type GarageCaseDrawerPanels,
  type GarageInvoicePickerProps,
} from "@/v2/core/cases-garage";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import {
  GarageCaseCustomerPanel,
  type GarageCaseOpenIntent,
} from "../components/garage-case-customer-panel";
import { GarageCaseFinancialsPanel } from "../components/garage-case-financials-panel";
import {
  GarageCaseManagementPanel,
  GarageCaseOwnerFields,
} from "../components/garage-case-side-panel";
import { GarageCaseInvoiceLinesTab } from "../components/garage-case-invoice-lines-panel";
import { GarageCaseEinvoicePanel } from "../components/garage-case-einvoice-panel";
import type { GarageCaseConfigFormState } from "../hooks/useGarageCaseConfigEdit";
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
  /** Cấu hình ERP đang sửa (phân loại, cờ, thuộc tính, ghi chú). */
  configForm?: GarageCaseConfigFormState;
  /** Bấm Phân loại khi đang xem để bật sửa nhanh. */
  onEditClassification?: () => void;
  /** Vừa bật sửa nhanh Phân loại: mở sẵn danh sách. */
  classificationOpen?: boolean;
  internalPrint: GarageCaseEntryViewProps["internalPrint"];
  performance: GarageCasePerformanceProps;
  /** Hộp chọn hóa đơn ghép từ tầng app, để phiếu xe ngoài gắn hóa đơn đầu ra ngay tại tab Tài chính. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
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
  configForm,
  onEditClassification,
  classificationOpen,
  internalPrint,
  performance,
  invoiceLines,
  InvoicePicker,
}: PanelsInput): GarageCaseDrawerPanels {
  return {
    entry: record ? (
      <GarageCaseEntryView
        record={record}
        form={entryForm}
        onRevert={onRevert}
        excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
        internalPrint={internalPrint}
        notice={
          record.dataWarnings?.length ? (
            <GarageCaseWarningsSection codes={record.dataWarnings} />
          ) : null
        }
        quoteExtra={
          <GarageCaseOwnerFields
            record={record}
            config={configForm}
            header={
              entryForm && {
                draft: entryForm.draft.header,
                onChange: entryForm.onHeaderChange,
              }
            }
            onEditClassification={onEditClassification}
            classificationOpen={classificationOpen}
          />
        }
        moreExtra={
          <GarageCaseManagementPanel
            record={record}
            form={configForm}
            headerEdit={
              entryForm && {
                origin: record.origin,
                draft: entryForm.draft.header,
                errors: entryForm.errors?.header,
                onChange: entryForm.onHeaderChange,
              }
            }
          />
        }
        invoiceExtra={
          isGarageCaseEinvoiceEligible(record) ? (
            <GarageCaseEinvoicePanel caseId={caseId} />
          ) : null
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
        performance={performance}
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
