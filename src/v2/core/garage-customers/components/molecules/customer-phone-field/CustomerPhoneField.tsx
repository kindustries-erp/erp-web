import * as React from "react";

import { V2FormField } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import type { CustomerPhoneFieldProps } from "./CustomerPhoneField.type";
import { CustomerPhoneInput } from "./CustomerPhoneInput";

/**
 * Ô SĐT khách trên form phiếu (kèm nhãn và lời báo lỗi): bọc `CustomerPhoneInput` trong `V2FormField`.
 */
export const CustomerPhoneField: React.FC<CustomerPhoneFieldProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const error =
    props.showError && !isV2PhoneComplete(props.phoneLocal)
      ? t("v2.garageCustomers.phoneField.invalid")
      : undefined;

  return (
    <V2FormField
      type="custom"
      className={props.className}
      label={props.label}
      required={props.required}
      error={error}
      value={props.phoneLocal}
      renderEdit={() => (
        <CustomerPhoneInput {...props} error={Boolean(error)} />
      )}
    />
  );
};
CustomerPhoneField.displayName = "CustomerPhoneField";
