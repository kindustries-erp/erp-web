import * as React from "react";
import { Receipt } from "lucide-react";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { InvoiceRow } from "@/v2/core/invoices";
import type { V2ModuleTab } from "@/v2/shared/components";
import { InvoiceShapeOverlays } from "../components/organisms/invoice-shape-overlays";
import {
  selectHasRunningSync,
  useInvoiceSyncRunsStore,
} from "../hooks/useInvoiceSyncRunsStore";
import { useInvoiceSyncRunsTracker } from "../hooks/useInvoiceSyncRunsTracker";
import {
  EinvoiceDraftCreateButton,
  EinvoiceDraftOverlays,
  type GarageEinvoiceComponent,
} from "./EinvoiceDrafts.overlays";
import { InvoiceHeaderActions } from "./InvoiceShapePage.actions.header";
import { InvoiceHeaderOverlays } from "./InvoiceShapePage.header.overlays";
import { useInvoiceHeaderOverlays } from "./useInvoiceHeaderOverlays";
import { useInvoiceReconcileSources } from "../drawers/invoice-reconcile";
import { useInvoiceShapePage } from "./InvoiceShapePage.hook";
import { buildInvoiceTabs } from "./InvoiceShapePage.tabs";
import {
  EINVOICE_DRAFTS_TAB,
  useEinvoiceDraftsTab,
} from "./useEinvoiceDraftsTab";
import { useInvoiceLinesTabs } from "./useInvoiceLinesTabs";
import {
  INVOICE_TAB_STATS_QUERY_KEY,
  useInvoiceTabStats,
} from "./useInvoiceTabStats";

export interface InvoicesFinancePageProps {
  syncUrl?: boolean;
  /** Hộp hóa đơn nháp của phiếu garage, thuộc module khác nên tầng app ghép vào. */
  GarageEinvoice?: GarageEinvoiceComponent;
}

const InvoiceShapeContent: React.FC<InvoicesFinancePageProps> = ({
  syncUrl = true,
  GarageEinvoice,
}) => {
  const { t } = useV2Translation();
  const state = useInvoiceShapePage();
  const linesTabs = useInvoiceLinesTabs(state);
  const tabStats = useInvoiceTabStats();
  const refreshStats = useV2InvalidateQueries(INVOICE_TAB_STATS_QUERY_KEY);
  const header = useInvoiceHeaderOverlays();
  const reconcileSources = useInvoiceReconcileSources();
  const drafts = useEinvoiceDraftsTab({
    hasGarage: Boolean(GarageEinvoice),
    onOpenInvoice: (id) => state.openDetail(id, "view", "info"),
  });
  // Theo dõi lượt đồng bộ suốt lúc trang mở: đóng drawer lượt vẫn được theo dõi, xong thì làm mới bảng
  useInvoiceSyncRunsTracker();
  const syncRunning = useInvoiceSyncRunsStore(selectHasRunningSync);

  return (
    <V2ModulePage<InvoiceRow>
      title={t("v2.invoices.page.title", "Hóa đơn")}
      description={t(
        "v2.invoices.page.description",
        "Quản lý hóa đơn mua vào, bán ra và tổng quan thuế",
      )}
      icon={<Receipt className="h-4 w-4" />}
      tabs={[
        ...buildInvoiceTabs(state, tabStats),
        ...linesTabs,
        // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
        drafts.tab as unknown as V2ModuleTab<InvoiceRow>,
      ]}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.HEADER}
      syncUrl={syncUrl}
      onTabChange={(key) => {
        state.setSelected([]);
        header.onTabChange(key);
      }}
      actions={
        <div className="flex items-center gap-2">
          {header.activeTab === EINVOICE_DRAFTS_TAB && (
            <EinvoiceDraftCreateButton drafts={drafts} />
          )}
          <InvoiceHeaderActions
            t={t}
            canUpdate={state.canUpdate}
            onOpen={header.open}
            syncRunning={syncRunning}
            canReconcile={reconcileSources.length > 0}
          />
        </div>
      }
      overlays={
        <>
          <InvoiceShapeOverlays state={state} />
          <EinvoiceDraftOverlays
            drafts={drafts}
            GarageEinvoice={GarageEinvoice}
          />
          <InvoiceHeaderOverlays
            header={header}
            canUpdate={state.canUpdate}
            selectedIds={state.selected}
            selectedDirection={state.selectedDirection}
            reconcileSources={reconcileSources}
          />
        </>
      }
    />
  );
};

/**
 * Trang hóa đơn điện tử trên V2: tổng quan, danh sách mua vào/bán ra,
 * menu ngữ cảnh 3 nhóm, chi nhánh từ `/api/v2/branches` và drawer chi tiết/chỉnh sửa.
 */
export const InvoicesFinancePage: React.FC<InvoicesFinancePageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.INVOICES,
      action: V2ErpAction.READ,
    }}
  >
    <InvoiceShapeContent {...props} />
  </V2PermissionGate>
);

export const InvoiceShapePage = InvoicesFinancePage;
