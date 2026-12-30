import * as React from "react";
import { Landmark } from "lucide-react";
import { CashflowQuestionChat } from "@/v2/core/cashflow-vouchers";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import "../../cashflowManagement.locale";
import { cashflowQuestionApi } from "../../api/cashflowQuestionApi";
import { CashflowManagementActions } from "../../components/molecules/cashflow-management-actions";
import { CashflowCompareDrawer } from "../../drawers/cashflow-compare-drawer/CashflowCompareDrawer";
import { CashflowExportDrawer } from "../../drawers/cashflow-export-drawer";
import { CashflowImportDrawer } from "../../drawers/cashflow-import-drawer";
import { CashflowManagementDrawer } from "../../drawers/cashflow-management-drawer";
import { CashflowManualDrawer } from "../../drawers/cashflow-manual-drawer";
import { ReconciliationFinanceDrawer } from "../../drawers/reconciliation-finance-drawer";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import { CASHFLOW_MANAGEMENT_PERMISSIONS } from "./cashflowManagementList.config";
import { useCashflowManagementListPage } from "./CashflowManagementListPage.hook";

export interface CashflowManagementListPageProps {
  className?: string;
}

const CashflowManagementListPageContent: React.FC<
  CashflowManagementListPageProps
> = ({ className }) => {
  const {
    t,
    tabs,
    defaultTab,
    drawer,
    actions,
    refreshStats,
    compareIds,
    openCompare,
    closeCompare,
  } = useCashflowManagementListPage();

  return (
    <V2ModulePage<CashflowManagementRow>
      className={className}
      defaultTab={defaultTab}
      title={t("v2.cashflowManagement.page.title")}
      description={t("v2.cashflowManagement.page.subtitle")}
      icon={<Landmark className="h-4 w-4" />}
      tabs={tabs}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.HEADER}
      syncUrl
      actions={
        actions && (
          <CashflowManagementActions
            canCreate={actions.canCreate}
            onManual={() => actions.open("manual")}
            onImport={() => actions.open("import")}
            onExport={() => actions.open("export")}
            onReconcile={
              actions.canReconcile ? () => actions.open("reconcile") : undefined
            }
          />
        )
      }
      overlays={
        <>
          <CashflowQuestionChat
            api={cashflowQuestionApi}
            onOpenDetail={drawer.openDetail}
          />
          <CashflowManagementDrawer
            recordId={drawer.openId}
            initialTab={drawer.initialTab}
            initialMode={drawer.initialMode}
            onClose={drawer.closeDetail}
          />
          <CashflowCompareDrawer
            ids={compareIds}
            onClose={closeCompare}
            onReopen={openCompare}
            onOpenDetail={(id) => {
              closeCompare();
              drawer.openDetail(id);
            }}
          />
          {actions && (
            <>
              <CashflowManualDrawer
                open={actions.panel === "manual"}
                sourceType={actions.sourceType}
                defaultAccountId={actions.accountId}
                onClose={actions.close}
              />
              <CashflowImportDrawer
                open={actions.panel === "import"}
                sourceType={actions.sourceType}
                defaultAccountId={actions.accountId}
                onClose={actions.close}
              />
              <ReconciliationFinanceDrawer
                open={actions.panel === "reconcile"}
                sourceType={actions.sourceType}
                defaultAccountId={actions.accountId}
                canUpdate={actions.canUpdate}
                onClose={actions.close}
              />
              <CashflowExportDrawer
                open={actions.panel === "export"}
                sourceType={actions.sourceType}
                accountId={actions.accountId}
                getTableQuery={actions.getTableQuery}
                onClose={actions.close}
              />
            </>
          )}
        </>
      }
    />
  );
};

/** Trang `/cashflow-management`: sao kê ngân hàng và sổ quỹ. Thiếu cả hai quyền thì hiện 403, không gọi API. */
export const CashflowManagementListPage: React.FC<
  CashflowManagementListPageProps
> = (props) => (
  <V2PermissionGate permission={CASHFLOW_MANAGEMENT_PERMISSIONS}>
    <CashflowManagementListPageContent {...props} />
  </V2PermissionGate>
);
CashflowManagementListPage.displayName = "CashflowManagementListPage";
