import * as React from "react";
import { Boxes } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import {
  GarageItemDrawer,
  garageItemsV2Api,
  useGarageItemsQuery,
  type GarageItem,
} from "@/v2/core/items-garage";
import { GarageItemGroupOverlays } from "./GarageItemGroupOverlays";
import { useGarageItemsPage } from "./GarageItemsPage.hook";

export function GarageItemsPage() {
  const state = useGarageItemsPage();
  const { t, groups } = state;
  // Mở thẳng `?tab=groups` thì nút tạo phải khớp tab ngay từ đầu
  const [activeTab, setActiveTab] = React.useState(
    () => new URLSearchParams(window.location.search).get("tab") ?? "list",
  );

  const tabs = React.useMemo<V2ModuleTab<GarageItem>[]>(
    () => [
      {
        key: "list",
        label: t("v2.itemsGarage.list", "Danh sách"),
        kind: "list",
        resetKey: `${state.tableId}-${state.tableKey}`,
        table: {
          tableId: state.tableId,
          columns: state.columns,
          getRowKey: (row) => row.id,
          mode: "server",
          fetchOptions: (params) => garageItemsV2Api.options(params),
          rowActions: state.rowActions,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t("v2.itemsGarage.empty", "Không có dữ liệu"),
          toolbar: {
            search: {},
            filterPanel: {},
            enableFullscreen: true,
            viewModes: {
              items: [
                {
                  key: "overview",
                  label: t("v2.itemsGarage.views.overview", "Tổng quan"),
                },
                {
                  key: "all",
                  label: t("v2.itemsGarage.views.all", "Tất cả cột"),
                },
              ],
              activeKey: state.view,
              onSelect: state.selectView,
            },
          },
        },
        useData: (query) => useGarageItemsQuery(query, state.onListError),
      },
      state.groups.tab,
    ],
    [state],
  );

  return (
    <V2ModulePage<GarageItem>
      title={t("v2.itemsGarage.title", "Danh mục hàng Garage")}
      description={t(
        "v2.itemsGarage.description",
        "Mã hàng, dịch vụ và đơn giá dùng khi lập báo giá",
      )}
      icon={<Boxes className="h-4 w-4" />}
      tabs={tabs}
      onTabChange={setActiveTab}
      actions={
        state.canCreate ? (
          activeTab === "groups" ? (
            <V2Button size="sm" onClick={groups.openCreate}>
              {t("v2.itemsGarage.groups.create", "Thêm nhóm hàng")}
            </V2Button>
          ) : (
            <V2Button size="sm" onClick={() => state.open(null, "edit")}>
              {t("v2.itemsGarage.create", "Thêm mã hàng")}
            </V2Button>
          )
        ) : undefined
      }
      overlays={
        <>
          {state.drawer && (
            <GarageItemDrawer
              open
              recordId={state.drawer.id}
              mode={state.drawer.mode}
              canUpdate={state.canUpdate}
              onClose={() => state.setDrawer(null)}
            />
          )}
          <GarageItemGroupOverlays
            groups={groups}
            canUpdate={state.canUpdate}
            t={t}
          />
          <V2ConfirmModal
            open={Boolean(state.deleteTarget)}
            title={t("v2.itemsGarage.delete.title", "Xác nhận xóa")}
            message={
              state.deleteTarget
                ? `${t("v2.itemsGarage.delete.message", "Xóa mã hàng")} ${state.deleteTarget.itemCode}?`
                : ""
            }
            confirmLabel={t("v2.itemsGarage.actions.delete", "Xóa")}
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
