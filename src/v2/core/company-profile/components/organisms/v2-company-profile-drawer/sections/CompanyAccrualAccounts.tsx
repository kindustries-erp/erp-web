import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2DrawerRowList,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../../domain/company-profile.enum";
import type { V2CompanyAccountOption } from "../../../../domain/entities/company-profile.entity";
import type {
  CompanyProfileFormErrors,
  CompanyProfileFormValues,
} from "../../../../domain/rules/company-profile-form.rules";

type AccrualFieldKey =
  | CompanyProfileFieldKey.PURCHASE_ACCRUAL_ACCOUNT
  | CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT;

const FIELDS: { key: AccrualFieldKey; name: "purchase" | "sale" }[] = [
  { key: CompanyProfileFieldKey.PURCHASE_ACCRUAL_ACCOUNT, name: "purchase" },
  { key: CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT, name: "sale" },
];

export interface CompanyAccrualAccountsProps {
  form: Pick<CompanyProfileFormValues, AccrualFieldKey>;
  errors: CompanyProfileFormErrors;
  editing: boolean;
  options?: V2CompanyAccountOption[];
  onChange: (key: AccrualFieldKey, value: string) => void;
}

/** Hai tài khoản treo khi hóa đơn chưa về: hàng mua (335) và doanh thu (3387). Để trống là dùng mặc định. */
export function CompanyAccrualAccounts({
  form,
  errors,
  editing,
  options = [],
  onChange,
}: CompanyAccrualAccountsProps) {
  const { t } = useV2Translation();
  const K = "v2.companyProfile.accrual";
  const accountLabel = (id: string) =>
    options.find((o) => o.value === id)?.label ?? id;

  return (
    <DrawerSection title={t(`${K}.section`)}>
      {editing ? (
        <div className="flex flex-col gap-3">
          {FIELDS.map(({ key, name }) => (
            <DrawerField
              key={key}
              label={t(`${K}.${name}`)}
              error={errors[key] && t(errors[key])}
              helperText={t(`${K}.${name}Hint`)}
            >
              <V2Combobox
                aria-label={t(`${K}.${name}`)}
                options={options}
                value={form[key] || null}
                placeholder={t(`${K}.${name}Default`)}
                clearable
                onValueChange={(value) => onChange(key, value ?? "")}
              />
            </DrawerField>
          ))}
        </div>
      ) : (
        <V2DrawerRowList
          rows={FIELDS.map(({ key, name }) => ({
            key,
            label: t(`${K}.${name}`),
            value: form[key]
              ? accountLabel(form[key])
              : t(`${K}.${name}Default`),
          }))}
        />
      )}
    </DrawerSection>
  );
}
