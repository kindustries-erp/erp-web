import * as React from "react";
import {
  ReceptionStatus,
  buildReceptionColumns,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import type { V2ModuleListTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useReceptionListQuery, vehicleReceptionsGarageApi } from "../../api";
import {
  useCreateGarageCaseFromReception,
  useOpenGarageCase,
} from "../../hooks/useOpenGarageCase";
import { useReceptionOpenParam } from "../../hooks/useReceptionOpenParam";
import { useReceptionQuickPrintStore } from "../../hooks/useReceptionQuickPrintStore";
import "../../receptionsGarage.locale";
import {
  buildReceptionRowActions,
  buildReceptionToolbarCreate,
} from "./receptionsTab.actions";

export const RECEPTIONS_TAB_KEY = "receptions";
export const RECEPTIONS_TABLE_ID = "v2-vehicle-receptions-garage-table";
const ALL = "all";

export interface UseVehicleReceptionsTabOptions {
  onOpenGuide?: () => void;
}

const openCheckSettings = () => {
  window.history.pushState(null, "", "/vehicle-check-settings");
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** Tab "Tiếp nhận xe" để ghép vào trang garage: bảng phiếu, lọc nhanh theo trạng thái, nút thêm. */
export function useVehicleReceptionsTab(
  options: UseVehicleReceptionsTabOptions = {},
): V2ModuleListTab<ReceptionListItem> {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.receptionsGarage.${key}`);
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.CREATE,
  });
  const { open, openNew } = useReceptionOpenParam();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.UPDATE,
  });
  const canCreateGarageCase = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  /** Giống API `create-case`: quyền sửa phiếu tiếp nhận và quyền tạo vụ việc garage. */
  const canCreateCaseFromRow = canUpdate && canCreateGarageCase;
  const createCaseFrom = useCreateGarageCaseFromReception();
  const openCase = useOpenGarageCase();
  const [statusGroup, setStatusGroup] = React.useState<string>(ALL);
  const status =
    statusGroup === ALL ? undefined : (statusGroup as ReceptionStatus);

  const onListError = React.useCallback(
    (error: unknown) =>
      useV2ToastStore.getState().showToast({
        title: extractV2ApiError(
          error,
          t("v2.receptionsGarage.toast.listError"),
        ),
        variant: "destructive",
      }),
    [t],
  );
  const columns = React.useMemo(
    () =>
      buildReceptionColumns(t, {
        openDetail: (row) => open(row.id),
        openCase,
      }),
    [t, open, openCase],
  );
  const rowActions = React.useMemo(
    () =>
      buildReceptionRowActions(t, {
        onView: (row) => open(row.id),
        onPrint: (row) =>
          useReceptionQuickPrintStore.getState().request(row.id),
        onCreateCase: canCreateCaseFromRow
          ? (row) => createCaseFrom(row.id)
          : undefined,
      }),
    [t, open, canCreateCaseFromRow, createCaseFrom],
  );

  return {
    key: RECEPTIONS_TAB_KEY,
    label: k("tabs.receptions"),
    kind: "list",
    resetKey: statusGroup,
    table: {
      tableId: RECEPTIONS_TABLE_ID,
      columns,
      getRowKey: (row) => row.id,
      mode: "server",
      fetchOptions: vehicleReceptionsGarageApi.options,
      rowActions,
      onRowDoubleClick: (row) => open(row.id),
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      emptyLabel: t("v2.vehicleReceptions.empty"),
      toolbar: {
        search: {
          placeholder: k("search.placeholder"),
        },
        filterPanel: {},
        filterGroup: {
          title: k("statusGroup.title"),
          items: [
            { key: ALL, label: k("statusGroup.all") },
            ...Object.values(ReceptionStatus).map((s) => ({
              key: s,
              label: t(`v2.vehicleReceptions.status.${s}`),
            })),
          ],
          activeKey: statusGroup,
          onChange: setStatusGroup,
        },
        create: buildReceptionToolbarCreate({
          t,
          canCreate,
          onCreate: openNew,
          onOpenGuide: options.onOpenGuide,
          onOpenSettings: canUpdate ? openCheckSettings : undefined,
        }),
      },
    },
    useData: (query) => useReceptionListQuery(query, status, onListError),
  };
}
