import * as React from "react";
import {
  CasesGarageDrawer,
  GarageCaseCompletionNoteModal,
  GarageCaseDrawerSection,
  type GarageInvoicePickerProps,
  type GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import { V2TraceabilityDrawer } from "@/v2/shared/components/organisms/v2-document-traceability";
import {
  GarageCasePrintFrame,
  useGarageCasePrint,
} from "../components/garage-case-print";
import { GarageCaseLinkedDocsPanel } from "../components/garage-case-linked-docs-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useCaseDetailQuery,
  useCaseGrossProfitQuery,
} from "../api/queries/useCaseDetailQueries";
import { GarageCaseFinancialsSidePanel } from "../components/garage-case-side-panel";
import { useGarageCaseEntryEdit } from "../hooks/useGarageCaseEntryEdit";
import { useGarageCaseGuardedSelection } from "../hooks/useGarageCaseGuardedSelection";
import { useGarageCaseInvoiceLines } from "../hooks/useGarageCaseInvoiceLines";
import { useGarageCaseKgaraSync } from "../hooks/useGarageCaseKgaraSync";
import { useGarageCaseDocumentSelection } from "../hooks/useGarageCaseDocumentSelection";
import { useGarageCaseDrawerHistory } from "../hooks/useGarageCaseDrawerHistory";
import { useGarageCaseDrawerView } from "../hooks/useGarageCaseDrawerView";
import { useGarageCaseProfitPrint } from "../hooks/useGarageCaseProfitPrint";
import { useGarageCaseSelection } from "../hooks/useGarageCaseSelection";
import { useGarageCaseVatRecord } from "../hooks/useGarageCaseVatRecord";
import { useGarageCaseStatusChange } from "../hooks/useGarageCaseStatusChange";
import type { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import {
  buildGarageCaseEntryProgress,
  buildGarageCaseMiniView,
  buildGarageCaseTraceabilityMiniView,
  invoiceLinesEdit,
} from "./GarageCaseDetailDrawer.helper";
import { buildGarageCaseDrawerPanels } from "./GarageCaseDetailDrawer.panels";
import { GarageCaseDiscardConfirm } from "./GarageCaseDiscardConfirm";
import { GarageCaseDocumentOverlay } from "./GarageCaseDocumentOverlay";
import { GarageCaseInvoiceWarningConfirm } from "./GarageCaseInvoiceWarningConfirm";

export interface CasesGarageDetailDrawerProps {
  caseId: string;
  openTab: GarageCaseDrawerTab;
  /** `openMode=edit` trên URL: mở form sửa khi tải xong. */
  openEdit?: boolean;
  /** `openMode=profit` trên URL: in Lợi nhuận dự kiến, thiếu giá vốn thì hiện modal nhập. */
  openProfit?: boolean;
  /** Mở sẵn drawer sơ đồ chứng từ liên kết (vd: mở từ Mini Canvas). */
  defaultLinkedDocsOpen?: boolean;
  onClose: () => void;
  /** Đầu công ty của bản in A4 (Báo giá sửa chữa, Lợi nhuận dự kiến), ghép từ tầng app. */
  PrintHeader?: React.ComponentType;
  /** Hộp chọn hóa đơn để gắn vào phiếu, ghép từ tầng app. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
  /** Nhân bản phiếu (nút ở chân drawer); bỏ trống khi không có quyền tạo. */
  onClone?: () => void;
  /** Mở đối chiếu thu chi bằng Excel của phiếu; bỏ trống khi không có quyền. */
  onReconcile?: (target: { caseId: string; caseCode?: string }) => void;
}

export type GarageCaseDetailDrawerProps = CasesGarageDetailDrawerProps;

/** Drawer chi tiết phiếu dịch vụ: nạp dữ liệu và ghép nội dung vào vỏ `CasesGarageDrawer` ở core. */
export function CasesGarageDetailDrawer({
  caseId,
  openTab,
  openEdit,
  openProfit,
  defaultLinkedDocsOpen = false,
  onClose,
  PrintHeader,
  InvoicePicker,
  SourceDocumentViewer,
  onClone,
  onReconcile,
}: CasesGarageDetailDrawerProps) {
  const { t } = useV2Translation();
  const view = useGarageCaseDrawerView(caseId, openTab);
  const selection = useGarageCaseDocumentSelection(caseId);
  const detail = useCaseDetailQuery(caseId);
  const saved = useGarageCaseVatRecord(detail.data);
  const grossProfit = useCaseGrossProfitQuery(caseId);
  const selectCase = useGarageCaseSelection(caseId, view);
  const { form, entry, onRevert, save, invoiceWarning, ...edit } =
    useGarageCaseEntryEdit({
      caseId,
      record: saved,
      openEdit,
      onStart: () => {
        view.setSection(GarageCaseDrawerSection.DETAIL);
      },
    });
  // Đang sửa ngày hoàn thành thì mức VAT mặc định theo ngày đang nhập.
  const editedDay = entry?.draft.header.completedAt;
  const record = useGarageCaseVatRecord(detail.data, editedDay);
  const invoiceLines = useGarageCaseInvoiceLines(detail.data);
  const sync = useGarageCaseKgaraSync(caseId, detail.data);
  const { statusChange, completionPrompt } = useGarageCaseStatusChange(
    detail.data,
  );
  const guard = useGarageCaseGuardedSelection({
    currentId: caseId,
    editing: edit.editing,
    dirty: edit.dirty,
    startEdit: edit.onStart,
    discardEdit: edit.onCancel,
    select: selectCase,
  });
  const { history, historyFailed, badges } = useGarageCaseDrawerHistory(
    caseId,
    detail.data,
  );
  const performance = {
    grossProfit: grossProfit.data,
    loading: grossProfit.isPending,
    failed: Boolean(grossProfit.error),
  };
  // Đang sửa thì in từ bản nháp (chưa cần lưu).
  const printer = useGarageCasePrint(record, entry?.draft);
  const { onPrint, internalPrint } = useGarageCaseProfitPrint({
    caseId,
    record,
    draft: entry?.draft,
    edit,
    save,
    print: printer.print,
    openProfit,
  });
  const [linkedDocsOpen, setLinkedDocsOpen] = React.useState(
    defaultLinkedDocsOpen,
  );
  const [classificationOpen, setClassificationOpen] = React.useState(false);
  if (!edit.editing && classificationOpen) setClassificationOpen(false);
  const editClassification = edit.onStart
    ? () => {
        setClassificationOpen(true);
        edit.onStart?.();
      }
    : undefined;

  return (
    <>
      <GarageCaseDiscardConfirm
        open={guard.asking}
        onConfirm={guard.confirm}
        onCancel={guard.dismiss}
      />
      <GarageCaseInvoiceWarningConfirm {...invoiceWarning} />
      <GarageCaseDocumentOverlay
        document={selection.document}
        onClose={selection.close}
        SourceDocumentViewer={SourceDocumentViewer}
      />
      <CasesGarageDrawer
        open
        onClose={onClose}
        caseRecord={record}
        miniView={record ? buildGarageCaseMiniView(record) : undefined}
        loading={detail.isPending}
        error={
          detail.error && !record
            ? extractV2ApiError(
                detail.error,
                t(
                  "v2.garageCasesPage.drawer.loadFailed",
                  "Không tải được phiếu dịch vụ",
                ),
              )
            : null
        }
        section={view.section}
        onSectionChange={view.setSection}
        badges={badges}
        edit={
          view.section === GarageCaseDrawerSection.INVOICE_LINES
            ? invoiceLinesEdit(edit, invoiceLines)
            : edit
        }
        sync={sync}
        statusChange={statusChange}
        entryProgress={
          record ? buildGarageCaseEntryProgress(record, entry) : undefined
        }
        print={{ onPrint }}
        onOpenLinkedDocs={() => setLinkedDocsOpen(true)}
        onClone={onClone}
        onReconcile={
          onReconcile &&
          (() => onReconcile({ caseId, caseCode: record?.caseCode }))
        }
        linkedDocsCount={badges?.documents}
        panels={buildGarageCaseDrawerPanels({
          caseId,
          record,
          history,
          historyFailed,
          onOpenDocument: selection.open,
          onSelectCase: guard.selectCase,
          entryForm: entry,
          onRevert: onRevert && ((target) => void onRevert(target)),
          invoiceLines,
          configForm: form,
          onEditClassification: editClassification,
          classificationOpen,
          internalPrint,
          performance,
          InvoicePicker,
        })}
        financialsRightPanel={
          record && (
            <GarageCaseFinancialsSidePanel
              record={record}
              performance={performance}
            />
          )
        }
      />
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
      <GarageCaseCompletionNoteModal {...completionPrompt} />
      <V2TraceabilityDrawer
        open={linkedDocsOpen}
        onClose={() => setLinkedDocsOpen(false)}
        docCode={record?.caseCode}
        count={badges?.documents}
        miniView={
          record
            ? buildGarageCaseTraceabilityMiniView(
                record,
                t("v2.traceability.drawerTitle", "Chứng từ liên kết"),
              )
            : undefined
        }
      >
        <GarageCaseLinkedDocsPanel
          caseId={caseId}
          editing={edit.editing}
          onOpenDocument={selection.open}
          InvoicePicker={InvoicePicker}
        />
      </V2TraceabilityDrawer>
    </>
  );
}

export { CasesGarageDetailDrawer as GarageCaseDetailDrawer };
