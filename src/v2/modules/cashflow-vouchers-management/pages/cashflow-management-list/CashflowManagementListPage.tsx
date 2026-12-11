import * as React from "react";
import { Landmark } from "lucide-react";
import { V2ModulePage, V2PermissionGate } from "@/v2/shared/components";
import "../../cashflowManagement.locale";
import { CashflowManagementDrawer } from "../../drawers/cashflow-management-drawer";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import { CASHFLOW_MANAGEMENT_PERMISSIONS } from "./cashflowManagementList.config";
import { useCashflowManagementListPage } from "./CashflowManagementListPage.hook";

export interface CashflowManagementListPageProps {
  className?: string;
}

const CashflowManagementListPageContent: React.FC<
  CashflowManagementListPageProps
> = ({ className }) => {
  const { t, tabs, drawer } = useCashflowManagementListPage();

  return (
    <V2ModulePage<CashflowManagementRow>
      className={className}
      defaultTab={tabs[0]?.key}
      title={t("v2.cashflowManagement.page.title")}
      description={t("v2.cashflowManagement.page.subtitle")}
      icon={<Landmark className="h-4 w-4" />}
      tabs={tabs}
      syncUrl
      overlays={
        <CashflowManagementDrawer
          recordId={drawer.openId}
          onClose={drawer.closeDetail}
        />
      }
    />
  );
};

/** Trang `/cashflow-management-v2`: sao kê ngân hàng và sổ quỹ. Thiếu cả hai quyền thì hiện 403, không gọi API. */
export const CashflowManagementListPage: React.FC<
  CashflowManagementListPageProps
> = (props) => (
  <V2PermissionGate permission={CASHFLOW_MANAGEMENT_PERMISSIONS}>
    <CashflowManagementListPageContent {...props} />
  </V2PermissionGate>
);
CashflowManagementListPage.displayName = "CashflowManagementListPage";
