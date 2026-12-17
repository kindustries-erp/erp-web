import { DrawerField, DrawerSection, V2Input } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../../domain/company-profile.enum";
import type {
  CompanyProfileFormErrors,
  CompanyProfileFormValues,
} from "../../../../domain/rules/company-profile-form.rules";

interface CompanyGeneralEditProps {
  form: CompanyProfileFormValues;
  errors: CompanyProfileFormErrors;
  onChange: <K extends keyof CompanyProfileFormValues>(
    key: K,
    value: CompanyProfileFormValues[K],
  ) => void;
}

const INPUT_CLASS = "text-base md:text-xs min-h-[44px] md:min-h-0";

export function CompanyGeneralEdit({
  form,
  errors,
  onChange,
}: CompanyGeneralEditProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection title={t("v2.companyProfile.generalSection")}>
      <DrawerField
        label={t("v2.companyProfile.companyName")}
        required
        error={
          errors[CompanyProfileFieldKey.COMPANY_NAME]
            ? t(errors[CompanyProfileFieldKey.COMPANY_NAME]!)
            : undefined
        }
      >
        <V2Input
          type="text"
          inputClassName={INPUT_CLASS}
          value={form.companyName}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.COMPANY_NAME, e.target.value)
          }
          placeholder={t("v2.companyProfile.companyNamePlaceholder")}
        />
      </DrawerField>
      <DrawerField
        label={t("v2.companyProfile.shortName")}
        helperText={t("v2.companyProfile.shortNameHint")}
        error={
          errors[CompanyProfileFieldKey.SHORT_NAME]
            ? t(errors[CompanyProfileFieldKey.SHORT_NAME]!)
            : undefined
        }
      >
        <V2Input
          type="text"
          inputClassName={INPUT_CLASS}
          value={form.shortName}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.SHORT_NAME, e.target.value)
          }
          placeholder={t("v2.companyProfile.shortNamePlaceholder")}
        />
      </DrawerField>
      <DrawerField label={t("v2.companyProfile.taxCode")}>
        <V2Input
          type="text"
          inputClassName={INPUT_CLASS}
          value={form.taxCode}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.TAX_CODE, e.target.value)
          }
          placeholder={t("v2.companyProfile.taxCodePlaceholder")}
        />
      </DrawerField>
      <DrawerField label={t("v2.companyProfile.address")}>
        <V2Input
          type="text"
          inputClassName={INPUT_CLASS}
          value={form.address}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.ADDRESS, e.target.value)
          }
          placeholder={t("v2.companyProfile.addressPlaceholder")}
        />
      </DrawerField>
    </DrawerSection>
  );
}
