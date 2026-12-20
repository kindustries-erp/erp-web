import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useSaveGarageItemGroupMutation } from "../api/mutations/useGarageItemGroupMutations";
import {
  emptyGarageItemGroupForm,
  isGarageItemGroupFormDirty,
  toGarageItemGroupForm,
  validateGarageItemGroupForm,
  type GarageItemGroup,
  type GarageItemGroupFormValue,
} from "../domain/garageItemGroup";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
} from "../domain/garageItem";
import { useGarageItemAccountOptions } from "./GarageItemAccounts.hook";

export interface GarageItemGroupDrawerProps {
  open: boolean;
  /** Nhóm đang sửa; `null` là tạo mới */
  group: GarageItemGroup | null;
  canUpdate: boolean;
  onClose: () => void;
}

export function useGarageItemGroupDrawer(props: GarageItemGroupDrawerProps) {
  const { t } = useV2Translation();
  const [initial, setInitial] = React.useState(emptyGarageItemGroupForm);
  const [form, setForm] = React.useState(initial);
  const [errorField, setErrorField] = React.useState<string | null>(null);
  const { accountOptions, labelById } = useGarageItemAccountOptions(props.open);
  const save = useSaveGarageItemGroupMutation(t, props.onClose);

  React.useEffect(() => {
    if (!props.open) return;
    const loaded = props.group
      ? toGarageItemGroupForm(props.group)
      : emptyGarageItemGroupForm();
    setForm(loaded);
    setInitial(loaded);
    setErrorField(null);
  }, [props.open, props.group]);

  const setField = <K extends keyof GarageItemGroupFormValue>(
    key: K,
    value: GarageItemGroupFormValue[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const submit = () => {
    const invalid = validateGarageItemGroupForm(form);
    setErrorField(invalid);
    if (invalid) return;
    save.mutate({ id: props.group?.id ?? null, form });
  };

  const accountLabels: Partial<Record<GarageItemAccountKey, string>> = {};
  for (const key of GARAGE_ITEM_ACCOUNT_KEYS) {
    const text = form[key] ? labelById.get(form[key]) : undefined;
    if (text) accountLabels[key] = text;
  }

  return {
    t,
    form,
    setField,
    accountOptions,
    accountLabels,
    creating: !props.group,
    dirty: isGarageItemGroupFormDirty(form, initial),
    saving: save.isPending,
    errorField,
    errorMessage:
      errorField === "groupCode"
        ? t(
            "v2.itemsGarage.groups.codeInvalid",
            "Mã nhóm chỉ gồm chữ, số, gạch nối và gạch dưới",
          )
        : t("v2.itemsGarage.form.required", "Trường này là bắt buộc"),
    submit,
  };
}
