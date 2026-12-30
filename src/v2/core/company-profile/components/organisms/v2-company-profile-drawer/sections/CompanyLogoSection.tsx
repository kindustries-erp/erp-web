import { DrawerSection } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CompanyProfileFieldKey,
  type CompanyLogoField,
} from "../../../../domain/company-profile.enum";
import { COMPANY_LOGO_TYPES } from "../../../../domain/rules/company-logo.rules";
import { CompanyLogoSlot } from "./CompanyLogoSlot";

interface CompanyLogoSectionProps {
  /** URL đã ghép địa chỉ API của từng logo. */
  logoUrls: Partial<Record<CompanyLogoField, string>>;
  uploading?: boolean;
  onSelectFile: (field: CompanyLogoField, file: File | undefined) => void;
  onRemoveLogo: (field: CompanyLogoField) => void;
}

const SLOTS = [
  {
    field: CompanyProfileFieldKey.LOGO,
    title: "v2.companyProfile.webLogo",
    hint: "v2.companyProfile.webLogoHint",
    wide: false,
  },
  {
    field: CompanyProfileFieldKey.DOCUMENT_LOGO,
    title: "v2.companyProfile.documentLogo",
    hint: "v2.companyProfile.documentLogoHint",
    wide: true,
  },
] as const;

/** Hai logo của công ty: trên web và trên chứng từ (bản in, PDF, Excel). */
export function CompanyLogoSection({
  logoUrls,
  uploading = false,
  onSelectFile,
  onRemoveLogo,
}: CompanyLogoSectionProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection title={t("v2.companyProfile.logoSection")}>
      <div className="grid grid-cols-2 gap-4 pb-2">
        {SLOTS.map(({ field, title, hint, wide }) => (
          <CompanyLogoSlot
            key={field}
            title={t(title)}
            hint={t(hint)}
            accept={COMPANY_LOGO_TYPES[field].join(",")}
            logoUrl={logoUrls[field]}
            wide={wide}
            uploading={uploading}
            onSelectFile={(file) => onSelectFile(field, file)}
            onRemove={() => onRemoveLogo(field)}
          />
        ))}
      </div>
    </DrawerSection>
  );
}
