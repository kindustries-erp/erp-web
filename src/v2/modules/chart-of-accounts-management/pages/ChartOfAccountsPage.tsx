import * as React from "react";
import { BookOpen } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2PermissionGate } from "@/v2/shared/components";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  ChartAccountDrawer,
  chartAccountsV2Api,
  useChartAccountsQuery,
  type ChartAccount,
} from "@/v2/core/chart-of-accounts";
import { useChartOfAccountsPage } from "./ChartOfAccountsPage.hook";

function ChartOfAccountsContent() {
  const state = useChartOfAccountsPage();
  const { t } = state;

  const tabs = React.useMemo<V2ModuleTab<ChartAccount>[]>(
    () => [
      {
        key: "list",
        label: t("v2.chartOfAccounts.list", "Danh sách"),
        kind: "list",
        resetKey: `${state.tableId}-${state.tableKey}`,
        table: {
          tableId: state.tableId,
          columns: state.columns,
          getRowKey: (row) => row.id,
          mode: "server",
          fetchOptions: (params) => chartAccountsV2Api.columnOptions(params),
          rowActions: state.rowActions,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t("v2.chartOfAccounts.empty", "Không có dữ liệu"),
          toolbar: {
            search: {},
            filterPanel: {},
            enableFullscreen: true,
            viewModes: {
              items: [
                {
                  key: "overview",
                  label: t("v2.chartOfAccounts.views.overview", "Tổng quan"),
                },
                {
                  key: "all",
                  label: t("v2.chartOfAccounts.views.all", "Tất cả cột"),
                },
              ],
              activeKey: state.view,
              onSelect: state.selectView,
            },
          },
        },
        useData: (query) => useChartAccountsQuery(query, state.onListError),
      },
    ],
    [state, t],
  );

  return (
    <V2ModulePage<ChartAccount>
      title={t("v2.chartOfAccounts.title", "Hệ thống tài khoản kế toán")}
      description={t(
        "v2.chartOfAccounts.description",
        "Danh mục tài khoản dùng khi hạch toán hóa đơn và thu chi",
      )}
      icon={<BookOpen className="h-4 w-4" />}
      tabs={tabs}
      actions={
        state.canCreate ? (
          <V2Button size="sm" onClick={() => state.open(null, "edit")}>
            {t("v2.chartOfAccounts.create", "Thêm tài khoản")}
          </V2Button>
        ) : undefined
      }
      overlays={
        <>
          {state.drawer && (
            <ChartAccountDrawer
              open
              recordId={state.drawer.id}
              mode={state.drawer.mode}
              canUpdate={state.canUpdate}
              onClose={() => state.setDrawer(null)}
            />
          )}
          <V2ConfirmModal
            open={Boolean(state.deleteTarget)}
            title={t("v2.chartOfAccounts.delete.title", "Xác nhận xóa")}
            message={
              state.deleteTarget
                ? `${t("v2.chartOfAccounts.delete.message", "Xóa tài khoản")} ${state.deleteTarget.accountCode}?`
                : ""
            }
            confirmLabel={t("v2.chartOfAccounts.actions.delete", "Xóa")}
            cancelLabel={t("v2.common.cancel", "Hủy")}
            variant="danger"
            isLoading={state.remove.isPending}
            onConfirm={() => {
              if (state.deleteTarget)
                state.remove.mutate(state.deleteTarget.id);
            }}
            onCancel={() => state.setDeleteTarget(null)}
            onOpenChange={(open) => !open && state.setDeleteTarget(null)}
          />
        </>
      }
    />
  );
}

export function ChartOfAccountsPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.ACCOUNTING_CONFIGS,
        action: V2ErpAction.READ,
      }}
    >
      <ChartOfAccountsContent />
    </V2PermissionGate>
  );
}
