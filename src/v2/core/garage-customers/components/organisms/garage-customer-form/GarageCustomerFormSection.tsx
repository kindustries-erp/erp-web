import { format } from "date-fns";
import {
  DrawerField,
  DrawerSection,
  V2DatePicker,
  V2PhoneInput,
  V2RadioCardGroup,
  V2RadioCardLayout,
  V2Textarea,
  V2TextField,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GARAGE_CUSTOMER_TYPES,
  isCompanyCustomer,
  type GarageCustomerFormValue,
  type GarageCustomerType,
} from "../../../domain/garageCustomer";
import type {
  GarageCustomerFormError,
  GarageCustomerFormErrorField,
} from "../../../domain/garageCustomerRules";

export type GarageCustomerFormErrors = Partial<
  Record<GarageCustomerFormErrorField, GarageCustomerFormError>
>;

export interface GarageCustomerFormSectionProps {
  form: GarageCustomerFormValue;
  errors: GarageCustomerFormErrors;
  setField: <K extends keyof GarageCustomerFormValue>(
    key: K,
    value: GarageCustomerFormValue[K],
  ) => void;
}

const k = (key: string) => `v2.garageCustomersPage.${key}`;

/**
 * Form tạo/sửa khách garage (chế độ sửa). Chế độ xem dùng `GarageCustomerInfoView`.
 * Cá nhân: CCCD và ngày sinh. Loại tổ chức (công ty, bảo hiểm, NCC...): mã số thuế, nhãn tên đổi thành "Tên công ty".
 */
export function GarageCustomerFormSection({
  form,
  errors,
  setField,
}: GarageCustomerFormSectionProps) {
  const { t } = useV2Translation();
  const errorText = (error?: GarageCustomerFormError) =>
    error ? t(k(`errors.${error}`)) : undefined;
  const company = isCompanyCustomer(form.customerType);
  const nameLabel = company
    ? t(k("columns.companyName"), "Tên công ty")
    : t(k("columns.name"), "Tên khách hàng");
  const typeLabel = t(k("columns.customerType"), "Loại khách");

  return (
    <div className="space-y-3">
      <DrawerSection title={t(k("drawer.identity"), "Thông tin khách hàng")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <DrawerField label={typeLabel} className="sm:col-span-2">
            <V2RadioCardGroup<GarageCustomerType>
              name="garage-customer-type"
              ariaLabel={typeLabel}
              layout={V2RadioCardLayout.INLINE}
              value={form.customerType}
              onValueChange={(v) => setField("customerType", v)}
              options={GARAGE_CUSTOMER_TYPES.map((value) => ({
                value,
                label: t(k(`customerTypes.${value}`), value),
              }))}
            />
          </DrawerField>
          <DrawerField
            label={nameLabel}
            required
            error={errorText(errors.name)}
          >
            <V2TextField
              viewing={false}
              value={form.name}
              aria-label={nameLabel}
              onChange={(v) => setField("name", v)}
            />
          </DrawerField>
          <DrawerField
            label={t("v2.garageCustomers.phoneField.label", "Số điện thoại")}
            required
            error={errorText(errors.phone)}
          >
            <V2PhoneInput
              value={form.phoneLocal}
              aria-label={t(
                "v2.garageCustomers.phoneField.label",
                "Số điện thoại",
              )}
              placeholder={t("v2.garageCustomers.phoneField.placeholder")}
              onChange={(local) => setField("phoneLocal", local)}
            />
          </DrawerField>
          <DrawerField label={t(k("columns.email"), "Email")}>
            <V2TextField
              viewing={false}
              type="email"
              value={form.email}
              onChange={(v) => setField("email", v)}
            />
          </DrawerField>
          {company ? (
            <DrawerField
              label={t(k("columns.taxCode"), "Mã số thuế")}
              error={errorText(errors.taxCode)}
            >
              <V2TextField
                viewing={false}
                className="font-mono"
                value={form.taxCode}
                aria-label={t(k("columns.taxCode"), "Mã số thuế")}
                placeholder="0312345678"
                onChange={(v) => setField("taxCode", v)}
              />
            </DrawerField>
          ) : (
            <>
              <DrawerField
                label={t(k("columns.identityNumber"), "CCCD")}
                error={errorText(errors.identityNumber)}
              >
                <V2TextField
                  viewing={false}
                  className="font-mono"
                  inputMode="numeric"
                  maxLength={12}
                  value={form.identityNumber}
                  aria-label={t(k("columns.identityNumber"), "CCCD")}
                  placeholder="001090012345"
                  onChange={(v) => setField("identityNumber", v)}
                />
              </DrawerField>
              <DrawerField label={t(k("columns.birthDate"), "Ngày sinh")}>
                <V2DatePicker
                  clearable
                  value={form.birthDate || null}
                  maxDate={format(new Date(), "yyyy-MM-dd")}
                  aria-label={t(k("columns.birthDate"), "Ngày sinh")}
                  onValueChange={(v) => setField("birthDate", v ?? "")}
                />
              </DrawerField>
            </>
          )}
        </div>
      </DrawerSection>
      <DrawerSection title={t(k("drawer.contact"), "Liên hệ & ghi chú")}>
        <div className="grid gap-3">
          <DrawerField label={t(k("columns.address"), "Địa chỉ")}>
            <V2Textarea
              className="min-h-16"
              value={form.address}
              onChange={(e) => setField("address", e.target.value)}
            />
          </DrawerField>
          <DrawerField label={t(k("columns.notes"), "Ghi chú")}>
            <V2Textarea
              className="min-h-20"
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
            />
          </DrawerField>
        </div>
      </DrawerSection>
    </div>
  );
}
