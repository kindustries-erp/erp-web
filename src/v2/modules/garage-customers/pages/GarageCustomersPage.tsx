import * as React from "react";
import { Contact } from "lucide-react";
import {
  GarageCustomerDrawer,
  useGarageCustomersQuery,
  type GarageCustomerRecord,
} from "@/v2/core/garage-customers";
import {
  V2Button,
  V2ConfirmModal,
  V2ModulePage,
  V2PermissionGate,
  type V2ModuleTab,
} from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction } from "@/v2/shared/types";
import { garageCustomersConfig } from "../garageCustomers.config";
import { useGarageCustomersPage } from "./GarageCustomersPage.hook";
import "../garageCustomers.locale";

const k = (key: string) => `v2.garageCustomerProfiles.${key}`;

/** Trang Khách hàng garage: bố cục và nối lõi; dữ liệu và thao tác lấy từ controller của lõi */
function GarageCustomersContent() {
  const state = useGarageCustomersPage();
  const { t } = state;

  const tabs = React.useMemo<V2ModuleTab<GarageCustomerRecord>[]>(
    () => [
      {
        key: "list",
        label: t(k("list"), "Danh sách"),
        kind: "list",
        resetKey: `${state.tableId}-${state.tableKey}`,
        table: {
          tableId: state.tableId,
          columns: state.columns,
          getRowKey: (row) => row.id,
          mode: "server",
          fetchOptions: (params) => garageCustomersConfig.api.options(params),
          rowActions: state.rowActions,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t(k("empty"), "Chưa có khách hàng"),
          toolbar: {
            search: {},
            filterPanel: {},
            enableFullscreen: true,
            viewModes: {
              items: [
                {
                  key: "overview",
                  label: t("v2.common.overview", "Tổng quan"),
                },
                { key: "all", label: t("v2.common.allColumns", "Tất cả cột") },
              ],
              activeKey: state.view,
              onSelect: state.selectView,
            },
          },
        },
        useData: (query) =>
          useGarageCustomersQuery({
            api: garageCustomersConfig.api,
            keys: garageCustomersConfig.keys,
            query,
            onError: state.onListError,
          }),
      },
    ],
    [state, t],
  );

  return (
    <V2ModulePage<GarageCustomerRecord>
      title={t(k("title"), "Khách hàng garage")}
      description={t(k("description"))}
      icon={<Contact className="h-4 w-4" />}
      tabs={tabs}
      actions={
        state.canCreate ? (
          <V2Button size="sm" onClick={() => state.open(null, "edit")}>
            {t(k("create"), "Thêm khách hàng")}
          </V2Button>
        ) : undefined
      }
      overlays={
        <>
          {state.drawer && (
            <GarageCustomerDrawer
              key={`${state.drawer.id ?? "new"}-${state.drawer.mode}`}
              config={garageCustomersConfig}
              open
              recordId={state.drawer.id}
              mode={state.drawer.mode}
              canUpdate={state.canUpdate}
              onClose={() => state.setDrawer(null)}
              onOpenCase={openCaseInNewTab}
            />
          )}
          <V2ConfirmModal
            open={Boolean(state.deleteTarget)}
            title={t(k("deleteTitle"), "Xác nhận xóa")}
            message={t(k("deleteMessage"), {
              defaultValue: "Bạn có chắc muốn xóa khách hàng này?",
              name: state.deleteTarget?.name ?? "",
            })}
            confirmLabel={t(k("deleteLabel"), "Xóa")}
            cancelLabel={t("v2.common.cancel", "Hủy")}
            variant="danger"
            isLoading={state.remove.isPending}
            onConfirm={() => {
              if (state.deleteTarget)
                state.remove.mutate(state.deleteTarget.id);
            }}
            onCancel={() => state.setDeleteTarget(null)}
          />
        </>
      }
    />
  );
}

/** Mở phiếu dịch vụ ở tab mới (trang phiếu garage V2 đọc `?open=<id>`), giữ drawer khách đang xem. */
const openCaseInNewTab = (caseId: string) =>
  window.open(
    `/garage-cases-v2?open=${encodeURIComponent(caseId)}`,
    "_blank",
    "noopener",
  );

export function GarageCustomersPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: garageCustomersConfig.permissionCollection,
        action: V2ErpAction.READ,
      }}
    >
      <GarageCustomersContent />
    </V2PermissionGate>
  );
}
