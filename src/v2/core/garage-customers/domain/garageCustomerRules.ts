import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import type { GarageCustomerFormValue } from "./garageCustomer";

export enum GarageCustomerFormError {
  NAME_REQUIRED = "nameRequired",
  PHONE_INVALID = "phoneInvalid",
}

/** Lỗi theo field của form khách; rỗng là hợp lệ. */
export function validateGarageCustomerForm(
  f: GarageCustomerFormValue,
): Partial<Record<"name" | "phone", GarageCustomerFormError>> {
  const errors: Partial<Record<"name" | "phone", GarageCustomerFormError>> = {};
  if (!f.name.trim()) errors.name = GarageCustomerFormError.NAME_REQUIRED;
  if (!isV2PhoneComplete(f.phoneLocal))
    errors.phone = GarageCustomerFormError.PHONE_INVALID;
  return errors;
}

export const isGarageCustomerFormDirty = (
  a: GarageCustomerFormValue,
  b: GarageCustomerFormValue,
) =>
  (Object.keys(a) as Array<keyof GarageCustomerFormValue>).some(
    (k) => a[k].trim() !== b[k].trim(),
  );
