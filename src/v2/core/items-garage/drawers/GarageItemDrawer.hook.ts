import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDrawerCancelEdit } from "@/v2/shared/components";
import { useGarageItemAccountLookups } from "./GarageItemAccounts.hook";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { garageItemsV2Api } from "../api/garageItemsApi";
import { useSaveGarageItemMutation } from "../api/mutations/useGarageItemMutations";
import { garageItemsKeys } from "../api/queries/garageItemsKeys";
import {
  emptyGarageItemForm,
  type GarageItem,
  type GarageItemFormValue,
} from "../domain/garageItem";
import {
  canOutsourceGarageItem,
  isGarageItemFormDirty,
  validateGarageItemForm,
} from "../domain/garageItemRules";

export interface GarageItemDrawerState {
  open: boolean;
  recordId: string | null;
  mode: "view" | "edit";
  canUpdate: boolean;
  onClose: () => void;
  /** Giá trị điền sẵn khi tạo mới (ví dụ chữ đang gõ ở ô tìm mã hàng). */
  initialForm?: Partial<GarageItemFormValue>;
  /** Tạo mới thành công: nhận mã hàng vừa tạo (trước khi đóng drawer). */
  onCreated?: (item: GarageItem) => void;
}

const toForm = (data: GarageItem): GarageItemFormValue => ({
  itemCode: data.itemCode ?? "",
  itemName: data.itemName ?? "",
  unit: data.unit ?? "",
  itemType: data.itemType ?? "",
  itemGroup: data.itemGroup ?? "",
  isOutsourced: data.isOutsourced ?? false,
  unitPrice: data.unitPrice ?? null,
  purchasePrice: data.purchasePrice ?? null,
  inventoryAccountId: data.inventoryAccountId ?? null,
  revenueAccountId: data.revenueAccountId ?? null,
  cogsAccountId: data.cogsAccountId ?? null,
});

export function useGarageItemDrawer(state: GarageItemDrawerState) {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState(state.mode);
  const [form, setForm] =
    React.useState<GarageItemFormValue>(emptyGarageItemForm);
  const [initial, setInitial] =
    React.useState<GarageItemFormValue>(emptyGarageItemForm);
  const [errorField, setErrorField] = React.useState<string | null>(null);
  const creating = !state.recordId;
  const prefill = React.useRef(state.initialForm);
  prefill.current = state.initialForm;
  const detail = useQuery({
    queryKey: garageItemsKeys.detail(state.recordId ?? "new"),
    queryFn: () => garageItemsV2Api.get(state.recordId!),
    enabled: state.open && Boolean(state.recordId),
  });

  React.useEffect(() => setMode(state.mode), [state.mode, state.open]);
  React.useEffect(() => {
    if (!state.open) return;
    setErrorField(null);
    if (detail.data) {
      const loaded = toForm(detail.data);
      setForm(loaded);
      setInitial(loaded);
    } else if (!state.recordId) {
      const fresh = { ...emptyGarageItemForm(), ...prefill.current };
      setForm(fresh);
      setInitial(fresh);
    }
  }, [state.open, state.recordId, detail.data]);

  React.useEffect(() => {
    if (!detail.error) return;
    const fallback = t(
      "v2.itemsGarage.form.loadError",
      "Không thể tải dữ liệu",
    );
    useV2ToastStore.getState().showToast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(detail.error, fallback),
    });
  }, [detail.error, t]);

  const save = useSaveGarageItemMutation(t, (item) => {
    if (creating) state.onCreated?.(item);
    state.onClose();
  });
  const lookups = useGarageItemAccountLookups(state.open, form, t);

  const setField = <K extends keyof GarageItemFormValue>(
    key: K,
    value: GarageItemFormValue[K],
  ) => {
    setErrorField((field) => (field === key ? null : field));
    setForm((current) => {
      const next = { ...current, [key]: value };
      // Đổi sang loại khác DV thì bỏ cờ gia công ngoài
      return canOutsourceGarageItem(next.itemType)
        ? next
        : { ...next, isOutsourced: false };
    });
  };

  const submit = () => {
    const missing = validateGarageItemForm(form, creating);
    if (missing) {
      setErrorField(missing);
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: t("v2.itemsGarage.form.missingInfo", "Thiếu thông tin"),
        description: t(
          "v2.itemsGarage.form.required",
          "Trường này là bắt buộc",
        ),
      });
      return;
    }
    setErrorField(null);
    save.mutate({ id: state.recordId, form });
  };

  const dirty = isGarageItemFormDirty(form, initial);
  const resetEdit = React.useCallback(() => {
    setForm(initial);
    setErrorField(null);
  }, [initial]);
  const cancel = useDrawerCancelEdit({
    creating,
    dirty,
    onClose: state.onClose,
    onReset: resetEdit,
    onBackToView: () => setMode("view"),
  });

  return {
    form,
    setField,
    ...lookups,
    mode,
    setMode,
    creating,
    codeEditable: creating,
    viewing: mode === "view" && !creating,
    loading: detail.isFetching,
    saving: save.isPending,
    dirty,
    ...cancel,
    errorField,
    errorMessage: t("v2.itemsGarage.form.required", "Trường này là bắt buộc"),
    submit,
  };
}
