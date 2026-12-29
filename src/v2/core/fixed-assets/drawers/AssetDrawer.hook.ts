import * as React from "react";
import { fixedAssetsApi } from "../api/fixedAssetsApi";
import {
  useAssetAction,
  useAssetLoadError,
  useAssetQuery,
} from "../api/fixedAssetsQueries";
import {
  toAssetDescription,
  toAssetUseForm,
  toPutInUsePayload,
  validateAssetUse,
  type AssetFormErrors,
  type AssetUseField,
  type AssetUseForm,
} from "../domain/fixedAssets.rules";
import type {
  MovementPayload,
  MovementType,
} from "../domain/fixedAssets.types";

/** `use`: đưa vào dùng; `edit`: sửa mô tả. */
export type AssetDrawerMode = "view" | "edit" | "use";
export type AssetConfirm = "backToDraft" | "remove";

export function useAssetDrawer(
  assetId: string,
  onClose: () => void,
  initialMode: AssetDrawerMode = "view",
) {
  const query = useAssetQuery(assetId);
  useAssetLoadError(query.error);
  const asset = query.data;
  const [mode, setMode] = React.useState<AssetDrawerMode>("view");
  const [form, setForm] = React.useState<AssetUseForm | null>(null);
  const [errors, setErrors] = React.useState<AssetFormErrors<AssetUseField>>(
    {},
  );
  const [movement, setMovement] = React.useState<MovementType | null>(null);
  const [confirm, setConfirm] = React.useState<AssetConfirm | null>(null);

  const start = React.useCallback(
    (next: "edit" | "use") => {
      if (!asset) return;
      setForm(toAssetUseForm(asset));
      setErrors({});
      setMode(next);
    },
    [asset],
  );
  const toView = () => {
    setMode("view");
    setConfirm(null);
    setMovement(null);
  };

  // Mở thẳng form "Đưa vào dùng" từ danh sách, chỉ một lần và chỉ khi thẻ còn nháp
  const startedRef = React.useRef(initialMode === "view");
  React.useEffect(() => {
    if (startedRef.current || !asset) return;
    startedRef.current = true;
    if (initialMode === "use" && asset.status !== "DRAFT") return;
    if (initialMode !== "view") start(initialMode);
  }, [asset, initialMode, start]);

  const update = useAssetAction(
    (value: AssetUseForm) =>
      fixedAssetsApi.updateAsset(assetId, toAssetDescription(value)),
    "saved",
    toView,
  );
  const use = useAssetAction(
    (value: AssetUseForm) =>
      fixedAssetsApi.putInUse(assetId, toPutInUsePayload(value)),
    "putInUse",
    toView,
  );
  const move = useAssetAction(
    (payload: MovementPayload) =>
      fixedAssetsApi.createMovement(assetId, payload),
    "moved",
    toView,
  );
  const backToDraft = useAssetAction(
    () => fixedAssetsApi.backToDraft(assetId),
    "backToDraft",
    toView,
  );
  const remove = useAssetAction(
    () => fixedAssetsApi.removeAsset(assetId),
    "removed",
    onClose,
  );

  const submit = () => {
    if (!form || !asset) return;
    const found = validateAssetUse(form, asset.assetClass, mode === "use");
    setErrors(found);
    if (Object.keys(found).length) return;
    (mode === "use" ? use : update).mutate(form);
  };

  return {
    asset,
    loading: query.isPending,
    failed: query.isError,
    mode,
    form,
    errors,
    movement,
    confirm,
    saving: update.isPending || use.isPending,
    moving: move.isPending,
    confirming: backToDraft.isPending || remove.isPending,
    start,
    toView,
    submit,
    setMovement,
    setConfirm,
    patchForm: (patch: Partial<AssetUseForm>) =>
      setForm((prev) => prev && { ...prev, ...patch }),
    submitMovement: (payload: MovementPayload) => move.mutate(payload),
    runConfirm: () =>
      (confirm === "remove" ? remove : backToDraft).mutate(undefined),
  };
}
