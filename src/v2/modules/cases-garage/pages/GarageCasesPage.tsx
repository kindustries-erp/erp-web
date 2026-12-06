import type * as React from "react";
import { Car } from "lucide-react";
import type {
  GarageCaseListItem,
  GarageInvoicePickerProps,
  GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import { GarageItemSearchField } from "@/v2/modules/items-garage";
import {
  ReceptionDrawer,
  useVehicleReceptionsTab,
} from "@/v2/modules/vehicle-receptions-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { LineItemSearchFieldProvider } from "@/v2/shared/context/LineItemSearchFieldContext";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
} from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseCreateDrawer } from "../drawers/GarageCaseCreateDrawer";
import { GarageCaseDetailDrawer } from "../drawers/GarageCaseDetailDrawer";
import { useGarageCaseOpenParam } from "../hooks/useGarageCaseOpenParam";
import { buildGarageCasesTabs } from "./GarageCasesPage.tabs";
import { useGarageCasesTabStats } from "./useGarageCasesTabStats";
import { useGarageCasesHeader } from "./useGarageCasesHeader";
import { useGarageCasesListTab } from "./useGarageCasesListTab";

export interface GarageCasesPageProps {
  /** Drawer hướng dẫn quy trình thuộc module khác nên tầng app ghép vào. */
  WorkflowGuide?: React.ComponentType<{ open: boolean; onClose: () => void }>;
  /** Đầu công ty trên báo giá, lấy từ Hồ sơ công ty. */
  QuoteLetterhead?: React.ComponentType;
  /** Hộp chọn hóa đơn thuộc module hóa đơn, dùng khi gắn hóa đơn vào phiếu. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
  /** Drawer chứng từ gốc (hóa đơn, giao dịch) thuộc module khác. */
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
  /** Chi nhánh ERP đang chọn ở shell; tab Tiến độ xưởng lọc theo chi nhánh này (bỏ trống là mọi chi nhánh). */
  branchId?: string;
}

function GarageCasesContent({
  WorkflowGuide,
  QuoteLetterhead,
  InvoicePicker,
  SourceDocumentViewer,
  branchId,
}: GarageCasesPageProps) {
  const { t } = useV2Translation();
  const { tab: casesTab, getTableParams } = useGarageCasesListTab();
  const { openId, openTab, openEdit, creating, fromReception, open, close } =
    useGarageCaseOpenParam();
  const header = useGarageCasesHeader({ WorkflowGuide, getTableParams });
  const receptionsTab = useVehicleReceptionsTab();
  const canReadReceptions = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.READ,
  });
  const canReadWorkshop = useV2HasPermission({
    collection: V2ErpResource.GARAGE_WORKSHOP,
    action: V2ErpAction.READ,
  });
  const stats = useGarageCasesTabStats();
  const tabs = buildGarageCasesTabs({
    t,
    stats,
    receptionsTab: canReadReceptions
      ? (receptionsTab as unknown as V2ModuleTab<GarageCaseListItem>)
      : undefined,
    casesTab,
    canReadWorkshop,
    branchId,
  });

  return (
    <V2ModulePage<GarageCaseListItem>
      title={t("v2.garageCasesPage.title", "Hoạt động garage")}
      icon={<Car className="h-4 w-4" />}
      actions={header.actions}
      overlays={
        <>
          {header.overlays}
          {openId ? (
            // Ô mã/tên hàng trong bảng nhập dòng tìm theo danh mục garage.
            <LineItemSearchFieldProvider value={GarageItemSearchField}>
              <GarageCaseDetailDrawer
                caseId={openId}
                openTab={openTab}
                openEdit={openEdit}
                onClose={close}
                QuoteLetterhead={QuoteLetterhead}
                InvoicePicker={InvoicePicker}
                SourceDocumentViewer={SourceDocumentViewer}
              />
            </LineItemSearchFieldProvider>
          ) : null}
          {creating ? (
            <LineItemSearchFieldProvider value={GarageItemSearchField}>
              <GarageCaseCreateDrawer
                fromReception={fromReception}
                onClose={close}
                onCreated={(id) => open(id)}
              />
            </LineItemSearchFieldProvider>
          ) : null}
          {canReadReceptions && <ReceptionDrawer />}
        </>
      }
      tabs={tabs}
      tabVariant={V2ModulePageTabVariant.STATUS_CHIP}
      tabBarClassName="pb-0"
    />
  );
}

/** Trang `/garage-cases-v2?tab=overview|receptions|cases|workshop`. */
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
