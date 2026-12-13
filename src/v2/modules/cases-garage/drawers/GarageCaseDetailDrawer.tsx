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
import { GarageCaseSidePanel } from "../components/garage-case-side-panel";
import { useGarageCaseEntryEdit } from "../hooks/useGarageCaseEntryEdit";
import { useGarageCaseGuardedSelection } from "../hooks/useGarageCaseGuardedSelection";
import { useGarageCaseKgaraSync } from "../hooks/useGarageCaseKgaraSync";
import { useGarageCaseDocumentSelection } from "../hooks/useGarageCaseDocumentSelection";
import { useGarageCaseDrawerHistory } from "../hooks/useGarageCaseDrawerHistory";
import { useGarageCaseDrawerView } from "../hooks/useGarageCaseDrawerView";
import { useGarageCaseSelection } from "../hooks/useGarageCaseSelection";
import { useGarageCaseStatusChange } from "../hooks/useGarageCaseStatusChange";
import type { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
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
  /** Đầu công ty của báo giá, ghép từ tầng app. */
  QuoteLetterhead?: React.ComponentType;
  /** Đầu công ty của bản in A4 (Báo giá sửa chữa, Lợi nhuận dự kiến), ghép từ tầng app. */
  PrintHeader?: React.ComponentType;
  /** Hộp chọn hóa đơn để gắn vào phiếu, ghép từ tầng app. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
}

/** Drawer chi tiết phiếu dịch vụ: nạp dữ liệu và ghép nội dung vào vỏ ở core. */
export function GarageCaseDetailDrawer({
  caseId,
  openTab,
  openEdit,
  defaultLinkedDocsOpen = false,
  onClose,
  QuoteLetterhead: _QuoteLetterhead,
  PrintHeader,
  InvoicePicker,
  SourceDocumentViewer,
}: GarageCaseDetailDrawerProps) {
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

  const sidePanel = (financialsOnly: boolean) =>
    detail.data ? (
      <GarageCaseSidePanel
        record={detail.data}
        performance={performance}
        financialsOnly={financialsOnly}
        form={form}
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
          detail.data
            ? {
                docType: "garage_case",
                recordId: detail.data.id,
                title: detail.data.caseCode,
                subtitle: [detail.data.licensePlate, detail.data.customerName]
                  .filter(Boolean)
                  .join(" · "),
                statusLabel: detail.data.statusName ?? detail.data.status,
              }
            : undefined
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
        statusChange={statusChange}
        entryProgress={
          detail.data
            ? {
                headerDone: Boolean(
                  (entry?.draft.header.licensePlate ??
                    detail.data.licensePlate) &&
                  (entry?.draft.header.customerName ??
                    detail.data.customerName),
                ),
                headerError: Boolean(
                  entry?.errors?.header &&
                  Object.keys(entry.errors.header).length > 0,
                ),
                quoteDone: Boolean(
                  entry?.draft.quote.odometerKm != null ||
                  entry?.draft.quote.discountAmount != null ||
                  entry?.draft.quote.discountRate != null ||
                  detail.data.totalAmountWithTax != null,
                ),
                quoteError: Boolean(
                  entry?.errors?.quote && entry.errors.quote.length > 0,
                ),
                linesCount:
                  entry?.draft.lines.length ??
                  detail.data.services?.filter((s) => !s.externalDeletedAt)
                    .length ??
                  0,
                linesError: Boolean(
                  entry?.errors?.lines && entry.errors.lines.length > 0,
                ),
              }
            : undefined
        }
        print={{ onPrint: printer.print }}
        onOpenLinkedDocs={() => setLinkedDocsOpen(true)}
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
            ? {
                docType: "traceability_canvas",
                recordId: detail.data.id,
                title: `${t("v2.traceability.drawerTitle", "Chứng từ liên kết")}: ${detail.data.caseCode}`,
                subtitle: [detail.data.licensePlate, detail.data.customerName]
                  .filter(Boolean)
                  .join(" · "),
                width: 520,
                height: 380,
                extraProps: { sourceType: "garage_case" },
              }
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
