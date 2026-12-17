import { DrawerField, DrawerSection, V2Input } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../../domain/company-profile.enum";
import type {
  CompanyProfileFormErrors,
  CompanyProfileFormValues,
} from "../../../../domain/rules/company-profile-form.rules";

interface CompanyContactEditProps {
  form: CompanyProfileFormValues;
  errors: CompanyProfileFormErrors;
  onChange: <K extends keyof CompanyProfileFormValues>(
    key: K,
    value: CompanyProfileFormValues[K],
  ) => void;
}

const INPUT_CLASS = "text-base md:text-xs min-h-[44px] md:min-h-0";

export function CompanyContactEdit({
  form,
  errors,
  onChange,
}: CompanyContactEditProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection title={t("v2.companyProfile.contactSection")}>
      <DrawerField label={t("v2.companyProfile.mobiPhone")}>
        <V2Input
          type="tel"
          inputClassName={INPUT_CLASS}
          value={form.mobiPhone}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.MOBI_PHONE, e.target.value)
          }
          placeholder={t("v2.companyProfile.mobiPhonePlaceholder")}
        />
      </DrawerField>
      <DrawerField
        label={t("v2.companyProfile.email")}
        error={
          errors[CompanyProfileFieldKey.EMAIL]
            ? t(errors[CompanyProfileFieldKey.EMAIL]!)
            : undefined
        }
      >
        <V2Input
          type="email"
          inputClassName={INPUT_CLASS}
          value={form.email}
          onChange={(e) =>
            onChange(CompanyProfileFieldKey.EMAIL, e.target.value)
          }
          placeholder={t("v2.companyProfile.emailPlaceholder")}
        />
      </DrawerField>
    </DrawerSection>
  );
}
