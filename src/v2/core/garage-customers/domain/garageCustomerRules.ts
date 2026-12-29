import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import {
  isCompanyCustomer,
  type GarageCustomerFormValue,
} from "./garageCustomer";

export enum GarageCustomerFormError {
  NAME_REQUIRED = "nameRequired",
  PHONE_INVALID = "phoneInvalid",
  IDENTITY_INVALID = "identityInvalid",
  TAX_CODE_INVALID = "taxCodeInvalid",
}

export type GarageCustomerFormErrorField =
  | "name"
  | "phone"
  | "identityNumber"
  | "taxCode";

/** CCCD đủ 12 số. */
export const IDENTITY_NUMBER_PATTERN = /^\d{12}$/;
/** MST 10 số, hoặc 10 số kèm `-` và 3 số của chi nhánh. */
export const TAX_CODE_PATTERN = /^\d{10}(-\d{3})?$/;

/** Lỗi theo field của form khách; rỗng là hợp lệ. CCCD và MST không bắt buộc; CCCD chỉ kiểm với cá nhân, MST kiểm với mọi loại. */
export function validateGarageCustomerForm(
  f: GarageCustomerFormValue,
): Partial<Record<GarageCustomerFormErrorField, GarageCustomerFormError>> {
  const errors: Partial<
    Record<GarageCustomerFormErrorField, GarageCustomerFormError>
  > = {};
  if (!f.name.trim()) errors.name = GarageCustomerFormError.NAME_REQUIRED;
  if (!isV2PhoneComplete(f.phoneLocal))
    errors.phone = GarageCustomerFormError.PHONE_INVALID;
  const company = isCompanyCustomer(f.customerType);
  const identity = f.identityNumber.trim();
  const taxCode = f.taxCode.trim();
  if (!company && identity && !IDENTITY_NUMBER_PATTERN.test(identity))
    errors.identityNumber = GarageCustomerFormError.IDENTITY_INVALID;
  if (taxCode && !TAX_CODE_PATTERN.test(taxCode))
    errors.taxCode = GarageCustomerFormError.TAX_CODE_INVALID;
  return errors;
}

export const isGarageCustomerFormDirty = (
  a: GarageCustomerFormValue,
  b: GarageCustomerFormValue,
) =>
  (Object.keys(a) as Array<keyof GarageCustomerFormValue>).some(
    (k) => a[k].trim() !== b[k].trim(),
  );
