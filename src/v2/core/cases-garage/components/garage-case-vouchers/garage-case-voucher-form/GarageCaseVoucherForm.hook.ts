import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { applyGarageVoucherFieldChange } from "./GarageCaseVoucherForm.change";
import {
  buildGarageVoucherFields,
  lockGarageVoucherFields,
  type GarageVoucherFieldParams,
} from "./GarageCaseVoucherForm.fields";
import type { GarageVoucherFormBaseProps } from "./GarageCaseVoucherForm.type";

/** Cấu hình ô và cách đổi nháp, dùng chung cho form trong modal và form trong drawer. */
export function useGarageVoucherFormFields(
  {
    context,
    draft,
    onChange,
    errors = {},
    disabled,
    lockType,
    lockedFields,
    scope,
  }: GarageVoucherFormBaseProps,
  options: Pick<
    GarageVoucherFieldParams,
    "hidePartnerName" | "statusInTypeHint" | "amountFirst"
  > = {},
) {
  const { t } = useV2Translation();
  const fields = lockGarageVoucherFields(
    buildGarageVoucherFields({
      t,
      draft,
      errors,
      disabled,
      lockType,
      scope,
      ...options,
    }),
    lockedFields,
  );
  const handleChange = (name: keyof GarageCaseVoucherDraft, value: unknown) => {
    if (disabled || lockedFields?.includes(name)) return;
    const next = applyGarageVoucherFieldChange(
      draft,
      name,
      value,
      context,
      lockType,
    );
    if (next) onChange(next);
  };
  return {
    t,
    tr: (key: string) => t(`v2.garageCaseVouchers.form.${key}`),
    fields,
    handleChange,
  };
}
