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
import {
  GarageCaseSidePanel,
  type GarageCaseQuickFocus,
  type GarageCaseSidePanelPart,
} from "../components/garage-case-side-panel";
import { useGarageCaseEntryEdit } from "../hooks/useGarageCaseEntryEdit";
import { useGarageCaseGuardedSelection } from "../hooks/useGarageCaseGuardedSelection";
import { useGarageCaseInvoiceLines } from "../hooks/useGarageCaseInvoiceLines";
import { useGarageCaseKgaraSync } from "../hooks/useGarageCaseKgaraSync";
import { useGarageCaseDocumentSelection } from "../hooks/useGarageCaseDocumentSelection";
import { useGarageCaseDrawerHistory } from "../hooks/useGarageCaseDrawerHistory";
import { useGarageCaseDrawerView } from "../hooks/useGarageCaseDrawerView";
import { useGarageCaseSelection } from "../hooks/useGarageCaseSelection";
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

export interface CasesGarageDetailDrawerProps {
  caseId: string;
  openTab: GarageCaseDrawerTab;
  /** `openMode=edit` trên URL: mở form sửa khi tải xong. */
  openEdit?: boolean;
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
  const grossProfit = useCaseGrossProfitQuery(caseId);
  const selectCase = useGarageCaseSelection(caseId, view);
  const { form, entry, onRevert, ...edit } = useGarageCaseEntryEdit({
    caseId,
    record: detail.data,
    openEdit,
    onStart: () => {
      view.setSection(GarageCaseDrawerSection.DETAIL);
    },
  });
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
  const printer = useGarageCasePrint(detail.data, entry?.draft);
  const [linkedDocsOpen, setLinkedDocsOpen] = React.useState(
    defaultLinkedDocsOpen,
  );
  const [focusField, setFocusField] =
    React.useState<GarageCaseQuickFocus | null>(null);
  if (!edit.editing && focusField !== null) setFocusField(null);
  const handleQuickEdit = edit.onStart
    ? (field: GarageCaseQuickFocus) => {
        setFocusField(field);
        edit.onStart?.();
      }
    : undefined;

  const sidePanel = (
    financialsOnly: boolean,
    part?: GarageCaseSidePanelPart,
  ) =>
    detail.data ? (
      <GarageCaseSidePanel
        part={part}
        record={detail.data}
        performance={performance}
        financialsOnly={financialsOnly}
        form={form}
        headerEdit={
          entry && {
            origin: detail.data.origin,
            draft: entry.draft.header,
            errors: entry.errors?.header,
            onChange: entry.onHeaderChange,
          }
        }
        onQuickEdit={handleQuickEdit}
        focusField={focusField}
      />
    ) : null;

  return (
    <>
      <GarageCaseDiscardConfirm
        open={guard.asking}
        onConfirm={guard.confirm}
        onCancel={guard.dismiss}
      />
      <GarageCaseDocumentOverlay
        document={selection.document}
        onClose={selection.close}
        SourceDocumentViewer={SourceDocumentViewer}
      />
      <CasesGarageDrawer
        open
        onClose={onClose}
        caseRecord={detail.data}
        miniView={
          detail.data ? buildGarageCaseMiniView(detail.data) : undefined
        }
        loading={detail.isPending}
        error={
          detail.error && !detail.data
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
          detail.data
            ? buildGarageCaseEntryProgress(detail.data, entry)
            : undefined
        }
        print={{ onPrint: printer.print, insurance: printer.insurance }}
        onOpenLinkedDocs={() => setLinkedDocsOpen(true)}
        onClone={onClone}
        onReconcile={
          onReconcile &&
          (() => onReconcile({ caseId, caseCode: detail.data?.caseCode }))
        }
        linkedDocsCount={badges?.documents}
        panels={buildGarageCaseDrawerPanels({
          caseId,
          record: detail.data,
          history,
          historyFailed,
          onOpenDocument: selection.open,
          onSelectCase: guard.selectCase,
          entryForm: entry,
          onRevert: onRevert && ((target) => void onRevert(target)),
          invoiceLines,
          // Tab Chi tiết dùng cột phải 2-column có thể thu gọn/mở rộng; chỉ giữ Tổng kết ở footer cột trái.
          entryAside: {
            footer: sidePanel(false, "summary"),
          },
        })}
        rightPanel={sidePanel(false, "detail-right")}
        financialsRightPanel={sidePanel(true)}
      />
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
      <GarageCaseCompletionNoteModal {...completionPrompt} />
      <V2TraceabilityDrawer
        open={linkedDocsOpen}
        onClose={() => setLinkedDocsOpen(false)}
        docCode={detail.data?.caseCode}
        count={badges?.documents}
        miniView={
          detail.data
            ? buildGarageCaseTraceabilityMiniView(
                detail.data,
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
