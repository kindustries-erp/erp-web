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
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { LineItemSearchFieldProvider } from "@/v2/shared/context/LineItemSearchFieldContext";
import {
  V2ModulePage,
  type V2ModuleTab,
} from "@/v2/shared/components/templates/v2-module-page";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseCreateDrawer } from "../drawers/GarageCaseCreateDrawer";
import { GarageCaseDetailDrawer } from "../drawers/GarageCaseDetailDrawer";
import { useGarageCaseOpenParam } from "../hooks/useGarageCaseOpenParam";
import { CasesDashboardGaragePage } from "./CasesDashboardGaragePage";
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
}

function GarageCasesContent({
  WorkflowGuide,
  QuoteLetterhead,
  InvoicePicker,
  SourceDocumentViewer,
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
      tabs={[
        {
          key: "overview",
          label: t("v2.garageCasesPage.tabs.overview", "Tổng quan"),
          kind: "dashboard",
          content: (
            <V2Stack className="min-h-0 flex-1 overflow-y-auto">
              <CasesDashboardGaragePage embedded />
            </V2Stack>
          ),
        },
        // Tiếp nhận xe đứng trước Phiếu dịch vụ (xe vào xưởng được tiếp nhận trước).
        // Mỗi tab giữ dữ liệu riêng; khung không trộn dòng giữa các tab nên ép kiểu dòng là an toàn.
        ...(canReadReceptions
          ? [receptionsTab as unknown as V2ModuleTab<GarageCaseListItem>]
          : []),
        casesTab,
      ]}
    />
  );
}

/** Trang `/garage-cases-v2?tab=overview|receptions|cases`. */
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
