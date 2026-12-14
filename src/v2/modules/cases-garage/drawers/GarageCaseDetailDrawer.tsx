import * as React from "react";
import {
  GarageCaseDrawer,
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
} from "../components/garage-case-side-panel";
import { useGarageCaseEntryEdit } from "../hooks/useGarageCaseEntryEdit";
import { useGarageCaseGuardedSelection } from "../hooks/useGarageCaseGuardedSelection";
import { useGarageCaseKgaraSync } from "../hooks/useGarageCaseKgaraSync";
import { useGarageCaseDocumentSelection } from "../hooks/useGarageCaseDocumentSelection";
import { useGarageCaseDrawerHistory } from "../hooks/useGarageCaseDrawerHistory";
import { useGarageCaseDrawerView } from "../hooks/useGarageCaseDrawerView";
import { useGarageCaseSelection } from "../hooks/useGarageCaseSelection";
import {
  useGarageCaseStatusChange,
  useGarageCaseStatusCommit,
} from "../hooks/useGarageCaseStatusChange";
import type { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import {
  buildGarageCaseEntryProgress,
  buildGarageCaseMiniView,
  buildGarageCaseTraceabilityMiniView,
} from "./GarageCaseDetailDrawer.helper";
import { buildGarageCaseDrawerPanels } from "./GarageCaseDetailDrawer.panels";
import { GarageCaseDiscardConfirm } from "./GarageCaseDiscardConfirm";
import { GarageCaseDocumentOverlay } from "./GarageCaseDocumentOverlay";

export interface GarageCaseDetailDrawerProps {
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
}

/** Drawer chi tiết phiếu dịch vụ: nạp dữ liệu và ghép nội dung vào vỏ ở core. */
export function GarageCaseDetailDrawer({
  caseId,
  openTab,
  openEdit,
  defaultLinkedDocsOpen = false,
  onClose,
  PrintHeader,
  InvoicePicker,
  SourceDocumentViewer,
  onClone,
}: GarageCaseDetailDrawerProps) {
  const { t } = useV2Translation();
  const view = useGarageCaseDrawerView(caseId, openTab);
  const selection = useGarageCaseDocumentSelection(caseId);
  const detail = useCaseDetailQuery(caseId);
  const grossProfit = useCaseGrossProfitQuery(caseId);
  const selectCase = useGarageCaseSelection(caseId, view);
  const commitStatus = useGarageCaseStatusCommit(caseId);
  const { form, entry, onRevert, pendingStatus, onStatusChange, ...edit } =
    useGarageCaseEntryEdit({
      caseId,
      record: detail.data,
      openEdit,
      onCommitStatus: commitStatus,
      onStart: () => {
        view.setSection(GarageCaseDrawerSection.DETAIL);
      },
    });
  const sync = useGarageCaseKgaraSync(caseId, detail.data);
  const statusChange = useGarageCaseStatusChange(detail.data);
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

  const resolvedStatus = statusChange
    ? {
        ...statusChange,
        status: pendingStatus ?? statusChange.status,
        onChange: onStatusChange,
      }
    : undefined;
  const sidePanel = (financialsOnly: boolean) =>
    detail.data ? (
      <GarageCaseSidePanel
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
        statusChange={resolvedStatus}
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
      <GarageCaseDrawer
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
        edit={edit}
        sync={sync}
        statusChange={
          statusChange && {
            ...statusChange,
            status: pendingStatus ?? statusChange.status,
            onChange: onStatusChange,
          }
        }
        entryProgress={
          detail.data
            ? buildGarageCaseEntryProgress(detail.data, entry)
            : undefined
        }
        print={{ onPrint: printer.print }}
        onOpenLinkedDocs={() => setLinkedDocsOpen(true)}
        onClone={onClone}
        linkedDocsCount={badges?.documents}
        panels={buildGarageCaseDrawerPanels({
          caseId,
          record: detail.data,
          performance,
          history,
          historyFailed,
          onOpenDocument: selection.open,
          onSelectCase: guard.selectCase,
          entryForm: entry,
          onRevert: onRevert && ((target) => void onRevert(target)),
        })}
        rightPanel={sidePanel(false)}
        financialsRightPanel={sidePanel(true)}
      />
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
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
