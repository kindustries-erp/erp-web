import * as React from "react";
import {
  fixedAssetsApi,
  useAssetAction,
  useAssetText,
  type AssetCategory,
  type AssetDrawerMode,
  type AssetMovement,
} from "@/v2/core/fixed-assets";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2PageBranchScope } from "@/v2/shared/hooks/useV2PageBranchScope";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const collection = V2ErpResource.FIXED_ASSETS;
const OPEN_PARAM = "open";
const EXPORT_NAME = "so-tai-san.xlsx";

export type AssetSlot =
  | { kind: "asset"; id: string; mode: AssetDrawerMode }
  | { kind: "count"; id: string }
  | { kind: "opening" }
  | { kind: "import" };

const slotKey = (slot: AssetSlot) =>
  "id" in slot ? `${slot.kind}-${slot.id}` : slot.kind;

const useCan = (action: V2ErpAction) =>
  useV2HasPermission({ collection, action });

/** Trạng thái trang: quyền, drawer đang mở và hộp thoại chờ xác nhận. */
export function useFixedAssetsPage() {
  const a = useAssetText();
  const { scope, locked } = useV2PageBranchScope(collection);
  const can = {
    create: useCan(V2ErpAction.CREATE),
    update: useCan(V2ErpAction.UPDATE),
    remove: useCan(V2ErpAction.DELETE),
    approve: useCan(V2ErpAction.APPROVE),
  };
  const drawers = useV2DockedDrawerSlots<AssetSlot>(slotKey);
  const { setDrawer } = drawers;
  const openAsset = React.useCallback(
    (id: string, mode: AssetDrawerMode = "view") =>
      setDrawer({ kind: "asset", id, mode }),
    [setDrawer],
  );
  const openCount = React.useCallback(
    (id: string) => setDrawer({ kind: "count", id }),
    [setDrawer],
  );

  // Link từ đơn mua mở thẳng thẻ (`?open=<id>`), mở xong thì bỏ khỏi URL
  const linked = useV2SearchParams().get(OPEN_PARAM);
  React.useEffect(() => {
    if (!linked) return;
    openAsset(linked);
    updateV2SearchParams((params) => params.delete(OPEN_PARAM));
  }, [linked, openAsset]);

  const [cancelling, setCancelling] = React.useState<AssetMovement | null>(
    null,
  );
  const [creatingCount, setCreatingCount] = React.useState(false);
  /** `row: null` là thêm nhóm mới */
  const [category, setCategory] = React.useState<{
    row: AssetCategory | null;
  } | null>(null);
  const [removing, setRemoving] = React.useState<AssetCategory | null>(null);

  const [view, setView] = React.useState("overview");
  const queryRef = React.useRef<V2TableQuery | null>(null);
  const exportAssets = useAssetAction(
    (query: V2TableQuery) => fixedAssetsApi.exportAssets(query),
    "exported",
    (blob) => saveBlob(blob, EXPORT_NAME),
  );
  const cancelMovement = useAssetAction(
    (reason: string) => fixedAssetsApi.cancelMovement(cancelling!.id, reason),
    "movementCancelled",
    () => setCancelling(null),
  );
  const saveCategory = useAssetAction(
    (body: Omit<AssetCategory, "id">) =>
      fixedAssetsApi.saveCategory(category?.row?.id ?? null, body),
    "categorySaved",
    () => setCategory(null),
  );
  const removeCategory = useAssetAction(
    (id: string) => fixedAssetsApi.removeCategory(id),
    "removed",
    () => setRemoving(null),
  );

  return {
    a,
    can,
    // Nhóm tài sản dùng chung toàn công ty: tài khoản giới hạn chi nhánh chỉ xem
    canEditCategories: !locked,
    branchId: scope?.id ?? null,
    drawers,
    openAsset,
    openCount,
    view,
    setView,
    queryRef,
    exportAssets,
    cancelling,
    setCancelling,
    cancelMovement,
    creatingCount,
    setCreatingCount,
    category,
    setCategory,
    saveCategory,
    removing,
    setRemoving,
    removeCategory,
  };
}

export type FixedAssetsPageState = ReturnType<typeof useFixedAssetsPage>;
