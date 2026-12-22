import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDrawerCancelEdit } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useSaveGarageCustomerMutation } from "../api/mutations/useGarageCustomerMutations";
import { useGarageCustomerVehiclesQuery } from "../api/queries/useGarageCustomerDocumentsQueries";
import {
  emptyGarageCustomerForm,
  toGarageCustomerForm,
  type GarageCustomerFormValue,
} from "../domain/garageCustomer";
import {
  isGarageCustomerFormDirty,
  validateGarageCustomerForm,
} from "../domain/garageCustomerRules";
import type { GarageCustomerFormErrors } from "../components/organisms/garage-customer-form";
import {
  GarageCustomerDrawerTab,
  type GarageCustomerDrawerProps,
} from "./GarageCustomerDrawer.type";

/** Trạng thái drawer khách: tải chi tiết, form, kiểm tra hợp lệ, lưu và tab đang mở. */
export function useGarageCustomerDrawer(props: GarageCustomerDrawerProps) {
  const { t } = useV2Translation();
  const { api, keys } = props.config;
  const id = props.recordId;
  const creating = !id;

  const [mode, setMode] = React.useState(props.mode);
  const [tab, setTab] = React.useState<string>(GarageCustomerDrawerTab.INFO);
  // Drawer tạo mới được mount lại mỗi lần mở, nên giá trị điền sẵn chỉ cần đọc lúc khởi tạo.
  const startForm = (): GarageCustomerFormValue => ({
    ...emptyGarageCustomerForm(),
    ...(creating ? props.initialForm : undefined),
  });
  const [form, setForm] = React.useState(startForm);
  const [initial, setInitial] = React.useState(startForm);
  const [errors, setErrors] = React.useState<GarageCustomerFormErrors>({});

  const detail = useQuery({
    queryKey: keys.detail(id ?? "new"),
    queryFn: () => api.get(id!),
    enabled: props.open && Boolean(id),
  });
  const vehicles = useGarageCustomerVehiclesQuery({
    api,
    keys,
    customerId: id ?? "",
    enabled:
      props.open && Boolean(id) && tab === GarageCustomerDrawerTab.VEHICLES,
  });

  React.useEffect(() => {
    if (!detail.data) return;
    const loaded = toGarageCustomerForm(detail.data);
    setForm(loaded);
    setInitial(loaded);
  }, [detail.data]);

  React.useEffect(() => {
    if (!detail.error) return;
    const fallback = t(
      "v2.garageCustomersPage.drawer.loadError",
      "Không thể tải thông tin khách hàng",
    );
    useV2ToastStore.getState().showToast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(detail.error, fallback),
    });
  }, [detail.error, t]);

  const save = useSaveGarageCustomerMutation(
    t,
    (saved, created) => {
      if (created && props.onCreated) props.onCreated(saved);
      else props.onClose();
    },
    { api, keys },
  );

  const setField = React.useCallback(
    <K extends keyof GarageCustomerFormValue>(
      field: K,
      value: GarageCustomerFormValue[K],
    ) => {
      const errorKey = field === "phoneLocal" ? "phone" : field;
      setErrors((current) => ({ ...current, [errorKey]: undefined }));
      setForm((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const submit = React.useCallback(() => {
    const found = validateGarageCustomerForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: t(
          "v2.garageCustomersPage.drawer.missingInfo",
          "Thiếu thông tin",
        ),
        description: Object.values(found)
          .map((error) => t(`v2.garageCustomersPage.errors.${error}`))
          .join(". "),
      });
      return;
    }
    save.mutate({ id, form });
  }, [form, id, save, t]);

  const viewing = mode === "view" && !creating;
  const dirty = isGarageCustomerFormDirty(form, initial);
  const resetEdit = React.useCallback(() => {
    setForm(initial);
    setErrors({});
  }, [initial]);
  const cancel = useDrawerCancelEdit({
    creating,
    dirty,
    onClose: props.onClose,
    onReset: resetEdit,
    onBackToView: () => setMode("view"),
  });

  return {
    t,
    mode,
    setMode,
    tab,
    setTab,
    form,
    setField,
    errors,
    record: detail.data ?? null,
    vehicles: {
      items: vehicles.data ?? [],
      loading: vehicles.isFetching,
      failed: Boolean(vehicles.error),
    },
    creating,
    viewing,
    dirty,
    ...cancel,
    loading: detail.isFetching,
    saving: save.isPending,
    submit,
  };
}

export type GarageCustomerDrawerState = ReturnType<
  typeof useGarageCustomerDrawer
>;
