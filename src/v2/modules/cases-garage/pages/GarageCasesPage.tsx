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
import { useGarageCasesListTab } from "./useGarageCasesListTab";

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
  const tableParamsRef = React.useRef<() => CaseListParams>(() => ({}));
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
  const {
    tab: casesTab,
    getTableParams,
    rowPrinter,
    compareIds,
    openCompare,
    closeCompare,
    bulkVoucher,
  } = useGarageCasesListTab({
    onOpenExport: header.openExport,
    onOpenGuide: header.openGuide,
    onOpenReconcile: header.openReconcile
      ? (item) =>
          header.openReconcile?.({ caseId: item.id, caseCode: item.caseCode })
      : undefined,
    onOpenReconcilePeriod: header.openReconcilePeriod,
  });
  tableParamsRef.current = getTableParams;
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
    casesTab,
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
          {header.reconcileOverlay}
        </>
      }
      tabs={tabs}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.STATUS_CHIP}
      tabBarClassName="pb-0"
    />
  );
}

/** Trang `/cases-garage?tab=overview|receptions|cases|workshop`. */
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
