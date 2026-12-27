import * as React from "react";
import { Plus, ShoppingCart } from "lucide-react";
import {
  getOrderStatusOptions,
  ProcurementListModals,
  useProcurementDeepLink,
  useProcurementList,
  useProcurementListTabState,
  useProcurementQuery,
  type ProcurementOrderRow,
} from "@/v2/core/procurement";
import {
  V2Button,
  V2ModulePage,
  V2PermissionGate,
  type V2ModuleTab,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  procurementOrdersErpConfig as config,
  procurementOrdersErpDisplay as display,
} from "../procurementOrdersErp.config";
import "../procurementOrdersErp.locale";

const NO_VIEWS = {};

function ProcurementOrdersErpContent() {
  const { t } = useV2Translation();
  const state = useProcurementList(config);
  const statusItems = React.useMemo(() => getOrderStatusOptions(t), [t]);
  const list = useProcurementListTabState<ProcurementOrderRow>({
    t,
    tableId: display.tableId,
    state,
    api: config.api,
    viewVisibility: display.viewVisibility ?? NO_VIEWS,
    buildColumns: display.buildColumns,
    statusItems,
  });
  useProcurementDeepLink(config, state);

  const tabs: V2ModuleTab<ProcurementOrderRow>[] = [
    {
      key: "orders",
      label: t("v2.procurementOrdersErp.title", "Đơn mua chung"),
      icon: ShoppingCart,
      kind: "list",
      resetKey: list.resetKey,
      table: {
        tableId: display.tableId,
        columns: list.columns,
        getRowKey: (row) => row.id,
        mode: "server",
        fetchOptions: list.fetchOptions,
        rowActions: list.rowActions,
        onRowClick: (row) => state.openView(row.id),
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.procurement.empty", "Không có dữ liệu"),
        toolbar: {
          search: {},
          filterPanel: {},
          filterGroup: list.filterGroup,
          viewModes: list.viewModes,
        },
      },
      useData: (query) =>
        useProcurementQuery(
          config,
          { ...query, ...list.filter },
          state.onListError,
        ),
    },
  ];

  return (
    <V2ModulePage<ProcurementOrderRow>
      title={t(display.titleKey, "Đơn mua chung")}
      description={t(display.descriptionKey, "")}
      icon={display.icon}
      tabs={tabs}
      actions={
        state.canCreate && (
          <V2Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={state.openCreate}
          >
            {t("v2.procurementOrdersErp.create", "Tạo đơn mua")}
          </V2Button>
        )
      }
      overlays={
        <>
          {state.renderDrawers((target, slot) =>
            display.renderDrawer({
              open: true,
              documentId: target.id,
              mode: target.mode,
              canUpdate: state.canUpdate,
              onClose: slot.close,
              queryKey: config.queryKey,
              api: config.api,
              approval: state.approval.gate,
              approvalConfigPath: config.approvalConfigPath,
              directConfirm: Boolean(config.directConfirmWhenApprovalOff),
              onSaved: (id) => slot.update({ id, mode: "view" }),
            }),
          )}
          <ProcurementListModals config={config} state={state} />
        </>
      }
    />
  );
}

/** Đơn mua chung: mua tài sản, công cụ dụng cụ và dịch vụ cho mọi chi nhánh. */
export function ProcurementOrdersErpPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.PROCUREMENT_ORDERS,
        action: V2ErpAction.READ,
      }}
    >
      <ProcurementOrdersErpContent />
    </V2PermissionGate>
  );
}
