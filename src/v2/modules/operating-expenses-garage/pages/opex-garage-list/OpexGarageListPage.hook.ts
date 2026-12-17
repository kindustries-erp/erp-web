import * as React from "react";
import {
  buildOpexColumns,
  type OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useOpexGarageBranchesQuery, useOpexGarageMutations } from "../../api";
import {
  OpexDrawerMode,
  type OpexDrawerState,
} from "../../drawers/opex-garage-drawer";
import { buildOpexRowActions } from "./OpexGarageListPage.actions";
import {
  OPEX_GARAGE_ALL_TAB,
  type OpexGarageTabKey,
} from "./opexGarageList.config";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({ collection: V2ErpResource.GARAGE, action });

/** Trạng thái trang: tab nhóm, quyền, cột, hành động dòng, drawer và hộp xóa. */
export function useOpexGarageListPage() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [activeTab, setActiveTab] =
    React.useState<OpexGarageTabKey>(OPEX_GARAGE_ALL_TAB);
  const getIdentity = React.useCallback(
    (target: OpexDrawerState) =>
      target.mode === OpexDrawerMode.CREATE ||
      target.mode === OpexDrawerMode.DUPLICATE
        ? null
        : (target.record?.id ?? target.recordId ?? null),
    [],
  );
  const {
    drawer,
    setDrawer,
    renderSlots: renderDrawers,
  } = useV2DockedDrawerSlots<OpexDrawerState>(getIdentity);
  const [deleteTarget, setDeleteTarget] =
    React.useState<OperatingExpenseRecord | null>(null);
  const [exportOpen, setExportOpen] = React.useState(false);
  /** Query bảng mới nhất của từng tab, cho chế độ xuất "Theo filter hiện tại" */
  const tableQueries = React.useRef<
    Partial<Record<OpexGarageTabKey, V2TableQuery>>
  >({});
  const canCreate = usePerm(V2ErpAction.CREATE);
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canDelete = usePerm(V2ErpAction.DELETE);
  const branches = useOpexGarageBranchesQuery();
  const { remove } = useOpexGarageMutations();

  const onListError = React.useCallback(
    (error: unknown) =>
      showToast({
        title: extractV2ApiError(error, t("v2.opexGarage.toast.listError")),
        variant: "destructive",
      }),
    [showToast, t],
  );

  const open = React.useCallback(
    (mode: OpexDrawerMode) => (row: OperatingExpenseRecord) =>
      setDrawer({ mode, record: row }),
    [],
  );

  const branchOptions = React.useMemo(
    () =>
      (branches.data ?? []).map((b) => ({
        value: b.id,
        label: `${b.code} - ${b.name}`,
      })),
    [branches.data],
  );
  const columns = React.useMemo(
    () =>
      buildOpexColumns(t, {
        branchOptions,
        openDetail: (id) =>
          setDrawer({ mode: OpexDrawerMode.VIEW, recordId: id }),
      }),
    [branchOptions, t],
  );
  const rowActions = React.useMemo(
    () =>
      buildOpexRowActions({
        t,
        canCreate,
        canUpdate,
        canDelete,
        onView: open(OpexDrawerMode.VIEW),
        onEdit: open(OpexDrawerMode.EDIT),
        onDuplicate: open(OpexDrawerMode.DUPLICATE),
        onDelete: setDeleteTarget,
      }),
    [canCreate, canDelete, canUpdate, open, t],
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await remove.mutateAsync(deleteTarget.id);
      showToast({
        title: t("v2.opexGarage.toast.deleted"),
        variant: "success",
      });
      setDeleteTarget(null);
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, t("v2.opexGarage.toast.saveError")),
        variant: "destructive",
      });
    }
  };

  return {
    t,
    activeTab,
    setActiveTab,
    canCreate,
    canUpdate,
    columns,
    rowActions,
    onListError,
    drawer,
    setDrawer,
    renderDrawers,
    openCreate: () => setDrawer({ mode: OpexDrawerMode.CREATE }),
    closeDrawer: () => setDrawer(null),
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    isDeleting: remove.isPending,
    exportOpen,
    tableQueries,
    setExportOpen,
  };
}

export type OpexGarageListState = ReturnType<typeof useOpexGarageListPage>;
