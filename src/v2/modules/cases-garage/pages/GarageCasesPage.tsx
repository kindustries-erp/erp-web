import * as React from "react";
import { useIsFetching } from "@tanstack/react-query";
import { Car } from "lucide-react";
import type {
  GarageCaseListItem,
  GarageInvoicePickerProps,
  GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import { GarageCashflowDrawer } from "@/v2/modules/cashflow-vouchers-garage";
import { GarageItemSearchField } from "@/v2/modules/items-garage";
import {
  ReceptionDrawer,
  useVehicleReceptionsTab,
} from "@/v2/modules/vehicle-receptions-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { LineItemSearchFieldProvider } from "@/v2/shared/context/LineItemSearchFieldContext";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
} from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseCompareDrawer } from "../drawers/GarageCaseCompareDrawer";
import { CasesGarageCreateDrawer } from "../drawers/CasesGarageCreateDrawer";
import { CasesGarageDetailDrawer } from "../drawers/CasesGarageDetailDrawer";
import { GarageCasePrintFrame } from "../components/garage-case-print";
import { useGarageCaseOpenParam } from "../hooks/useGarageCaseOpenParam";
import { useGarageCaseOpenRecord } from "../hooks/useGarageCaseOpenRecord";
import { useGarageCaseDrawerSlots } from "../hooks/useGarageCaseDrawerSlots";
import type { CaseListParams } from "../domain/caseQuery.type";
import { buildGarageCasesTabs } from "./GarageCasesPage.tabs";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { casesDashboardKeys } from "../api/queries/casesDashboardKeys";
import { useGarageCasesTabStats } from "./useGarageCasesTabStats";
import { useGarageCasesHeader } from "./useGarageCasesHeader";
import {
  GARAGE_CASES_TAB_CONFIG,
  GARAGE_KGARA_CN2_TAB_CONFIG,
} from "./garageCasesListTab.config";
import { useGarageCasesListTab } from "./useGarageCasesListTab";
import { useGarageCasesListShared } from "./useGarageCasesListShared";
import { useKgaraCn2SyncAction } from "./useKgaraCn2SyncAction";

export interface GarageCasesPageProps {
  /** Drawer hướng dẫn quy trình thuộc module khác nên tầng app ghép vào. */
  WorkflowGuide?: React.ComponentType<{ open: boolean; onClose: () => void }>;
  /** Đầu công ty của bản in A4 từ menu In báo giá, ghép từ tầng app. */
  PrintHeader?: React.ComponentType;
  /** Hộp chọn hóa đơn thuộc module hóa đơn, dùng khi gắn hóa đơn vào phiếu. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  /** Drawer chứng từ gốc (hóa đơn, giao dịch) thuộc module khác. */
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
  /** Chi nhánh ERP đang chọn ở shell; tab Tiến độ xưởng lọc theo chi nhánh này (bỏ trống là mọi chi nhánh). */
  branchId?: string;
}

function GarageCasesContent({
  WorkflowGuide,
  PrintHeader,
  InvoicePicker,
  SourceDocumentViewer,
  branchId,
}: GarageCasesPageProps) {
  const { t } = useV2Translation();
  const searchParams = useV2SearchParams();
  const activeTab = searchParams.get("tab") ?? "overview";
  const showHeaderActions = activeTab === "overview";
  const tableParamsRef = React.useRef<() => CaseListParams | undefined>(
    () => undefined,
  );
  const {
    openTab,
    openEdit,
    creating,
    fromReception,
    cloneFrom,
    open,
    openClone,
    close,
  } = useGarageCaseOpenParam();
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const openId = useGarageCaseOpenRecord();
  const { renderDetailDrawers, renderCreateDrawers } = useGarageCaseDrawerSlots(
    { openId, openTab, openEdit, creating, fromReception, cloneFrom },
  );
  const refreshOverview = useV2InvalidateQueries(casesDashboardKeys.all);
  const isOverviewReloading =
    useIsFetching({ queryKey: casesDashboardKeys.all }) > 0;
  const header = useGarageCasesHeader({
    WorkflowGuide,
    getTableParams: () => tableParamsRef.current(),
    activeTab,
    onReload: refreshOverview,
    isReloading: isOverviewReloading,
  });
  const shared = useGarageCasesListShared();
  const { rowPrinter, compareIds, openCompare, closeCompare, bulkVoucher } =
    shared;
  const listTabInput = {
    shared,
    onOpenExport: header.openExport,
    onOpenGuide: header.openGuide,
    onOpenReconcile: header.openReconcile
      ? (item: GarageCaseListItem) =>
          header.openReconcile?.({ caseId: item.id, caseCode: item.caseCode })
      : undefined,
    onOpenReconcilePeriod: header.openReconcilePeriod,
  };
  const casesList = useGarageCasesListTab({
    ...listTabInput,
    config: GARAGE_CASES_TAB_CONFIG,
  });
  const cn2Sync = useKgaraCn2SyncAction();
  const cn2List = useGarageCasesListTab({
    ...listTabInput,
    config: GARAGE_KGARA_CN2_TAB_CONFIG,
    sync: cn2Sync.sync,
  });
  // Xuất Excel theo bảng của tab danh sách đang mở; tab khác không có bộ lọc hiện tại.
  tableParamsRef.current = () =>
    activeTab === GARAGE_CASES_TAB_CONFIG.tabKey
      ? casesList.getTableParams()
      : activeTab === GARAGE_KGARA_CN2_TAB_CONFIG.tabKey
        ? cn2List.getTableParams()
        : undefined;
  const receptionsTab = useVehicleReceptionsTab({
    onOpenGuide: header.openGuide,
  });
  const canReadReceptions = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.READ,
  });
  const canReadWorkshop = useV2HasPermission({
    collection: V2ErpResource.GARAGE_WORKSHOP,
    action: V2ErpAction.READ,
  });
  const stats = useGarageCasesTabStats();
  const refreshStats = useV2InvalidateQueries(casesDashboardKeys.stats());
  const tabs = buildGarageCasesTabs({
    t,
    stats,
    receptionsTab: canReadReceptions
      ? (receptionsTab as unknown as V2ModuleTab<GarageCaseListItem>)
      : undefined,
    casesTab: casesList.tab,
    kgaraCn2Tab: cn2List.tab,
    canReadWorkshop,
    branchId,
    onOpenExport: header.openExport,
    onOpenGuide: header.openGuide,
  });

  return (
    <V2ModulePage<GarageCaseListItem>
      title={t("v2.garageCasesPage.title", "Hoạt động garage")}
      icon={<Car className="h-4 w-4" />}
      actions={showHeaderActions ? header.actions : undefined}
      overlays={
        <>
          {header.overlays}
          {renderDetailDrawers((slotCase, slot) => (
            // Ô mã/tên hàng trong bảng nhập dòng tìm theo danh mục garage.
            <LineItemSearchFieldProvider value={GarageItemSearchField}>
              <CasesGarageDetailDrawer
                caseId={slotCase.caseId}
                openTab={slotCase.openTab}
                openEdit={slotCase.openEdit}
                onClose={() => {
                  slot.close();
                  if (openId === slotCase.caseId) close();
                }}
                PrintHeader={PrintHeader}
                InvoicePicker={InvoicePicker}
                SourceDocumentViewer={SourceDocumentViewer}
                onClone={
                  canCreate ? () => openClone(slotCase.caseId) : undefined
                }
                onReconcile={header.openReconcile}
              />
            </LineItemSearchFieldProvider>
          ))}
          {renderCreateDrawers((slotCreate, slot) => (
            <LineItemSearchFieldProvider value={GarageItemSearchField}>
              <CasesGarageCreateDrawer
                fromReception={slotCreate.fromReception}
                cloneFrom={slotCreate.cloneFrom}
                branchId={branchId}
                onClose={() => {
                  slot.close();
                  if (creating) close();
                }}
                onCreated={(id) => {
                  slot.close();
                  open(id);
                }}
                PrintHeader={PrintHeader}
              />
            </LineItemSearchFieldProvider>
          ))}
          {canReadReceptions && <ReceptionDrawer />}
          <GarageCasePrintFrame
            printer={rowPrinter}
            PrintHeader={PrintHeader}
          />
          <GarageCaseCompareDrawer
            caseIds={compareIds}
            onClose={closeCompare}
            onReopen={openCompare}
            onOpenDetail={(id) => {
              open(id);
            }}
          />
          <GarageCashflowDrawer
            state={bulkVoucher.voucherState}
            onClose={bulkVoucher.closeVoucher}
            onModeChange={bulkVoucher.setVoucherState}
            canUpdate={bulkVoucher.canUpdate}
          />
          {cn2Sync.overlay}
          {header.reconcileOverlay}
        </>
      }
      tabs={tabs}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.HEADER}
    />
  );
}

/** Trang `/cases-garage?tab=overview|receptions|cases|kgara-cn2|workshop`. */
export function GarageCasesPage(props: GarageCasesPageProps) {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.GARAGE,
        action: V2ErpAction.READ,
      }}
    >
      <GarageCasesContent {...props} />
    </V2PermissionGate>
  );
}
