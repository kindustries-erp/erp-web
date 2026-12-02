import * as React from "react";
import {
  buildGarageCaseHistory,
  GarageCaseDetailView,
  GarageCaseDrawer,
  GarageCaseDrawerSection,
  type GarageInvoicePickerProps,
  type GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useCaseCustomerCasesQuery,
  useCaseDetailQuery,
  useCaseGrossProfitQuery,
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../api/queries/useCaseDetailQueries";
import { GarageCaseSidePanel } from "../components/garage-case-side-panel";
import { useGarageCaseConfigEdit } from "../hooks/useGarageCaseConfigEdit";
import { useGarageCaseGuardedSelection } from "../hooks/useGarageCaseGuardedSelection";
import { useGarageCaseKgaraSync } from "../hooks/useGarageCaseKgaraSync";
import { useGarageCaseDocumentSelection } from "../hooks/useGarageCaseDocumentSelection";
import { useGarageCaseDrawerView } from "../hooks/useGarageCaseDrawerView";
import { useGarageCaseSelection } from "../hooks/useGarageCaseSelection";
import type { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import { buildGarageCaseDrawerPanels } from "./GarageCaseDetailDrawer.panels";
import { GarageCaseDiscardConfirm } from "./GarageCaseDiscardConfirm";
import { GarageCaseDocumentOverlay } from "./GarageCaseDocumentOverlay";

export interface GarageCaseDetailDrawerProps {
  caseId: string;
  openTab: GarageCaseDrawerTab;
  /** `openMode=edit` trên URL: mở form sửa khi tải xong. */
  openEdit?: boolean;
  onClose: () => void;
  /** Đầu công ty của báo giá, ghép từ tầng app. */
  QuoteLetterhead?: React.ComponentType;
  /** Hộp chọn hóa đơn để gắn vào phiếu, ghép từ tầng app. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
}

/** Chỉ cần tổng số phiếu của khách cho badge. */
const CUSTOMER_COUNT_PARAMS = { page: 1, pageSize: 1 };

/** Drawer chi tiết phiếu dịch vụ: nạp dữ liệu và ghép nội dung vào vỏ ở core. */
export function GarageCaseDetailDrawer({
  caseId,
  openTab,
  openEdit,
  onClose,
  QuoteLetterhead,
  InvoicePicker,
  SourceDocumentViewer,
}: GarageCaseDetailDrawerProps) {
  const { t } = useV2Translation();
  const view = useGarageCaseDrawerView(caseId, openTab);
  const selection = useGarageCaseDocumentSelection(caseId);
  const detail = useCaseDetailQuery(caseId);
  const grossProfit = useCaseGrossProfitQuery(caseId);
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);
  const selectCase = useGarageCaseSelection(caseId, view);
  const { form, ...edit } = useGarageCaseConfigEdit({
    caseId,
    record: detail.data,
    openEdit,
    onStart: () => {
      view.setSection(GarageCaseDrawerSection.DETAIL);
      view.setDetailView(GarageCaseDetailView.QUOTE);
    },
  });
  const sync = useGarageCaseKgaraSync(caseId, detail.data);
  const guard = useGarageCaseGuardedSelection({
    currentId: caseId,
    editing: edit.editing,
    dirty: edit.dirty,
    startEdit: edit.onStart,
    discardEdit: edit.onCancel,
    select: selectCase,
  });
  const customerCases = useCaseCustomerCasesQuery(
    caseId,
    CUSTOMER_COUNT_PARAMS,
  );

  const settlementCount = settlements.data?.pagination.total;
  const invoiceCount = invoices.data?.pagination.total;
  const history = React.useMemo(
    () =>
      detail.data && settlements.data && invoices.data
        ? buildGarageCaseHistory(
            detail.data,
            settlements.data.items,
            invoices.data.items,
            t,
          )
        : undefined,
    [detail.data, settlements.data, invoices.data, t],
  );
  const performance = {
    grossProfit: grossProfit.data,
    loading: grossProfit.isPending,
    failed: Boolean(grossProfit.error),
  };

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
        detailView={view.detailView}
        onDetailViewChange={view.setDetailView}
        badges={{
          documents:
            settlementCount === undefined || invoiceCount === undefined
              ? undefined
              : settlementCount + invoiceCount,
          customerCases: customerCases.data?.extraData.customer.caseCount,
          historyItems: history?.length,
        }}
        edit={edit}
        sync={sync}
        panels={buildGarageCaseDrawerPanels({
          caseId,
          record: detail.data,
          performance,
          history,
          historyFailed: [settlements, invoices].some(
            (query) => query.error && !query.data,
          ),
          onOpenDocument: selection.open,
          onSelectCase: guard.selectCase,
          QuoteLetterhead,
          InvoicePicker,
        })}
        rightPanel={sidePanel(false)}
        financialsRightPanel={sidePanel(true)}
      />
    </>
  );
}
