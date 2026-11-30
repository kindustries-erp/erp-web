import {
  DrawerSection,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CompanyProfileFormValues } from "../../../../domain/rules/company-profile-form.rules";

interface CompanyContactViewProps {
  data: CompanyProfileFormValues;
}

export function CompanyContactView({ data }: CompanyContactViewProps) {
  const { t } = useV2Translation();

  const rows: DrawerRowConfig[] = [
    {
      key: "mobiPhone",
      label: t("v2.companyProfile.mobiPhone"),
      value: data.mobiPhone || "—",
      copyable: Boolean(data.mobiPhone),
      copyText: data.mobiPhone,
    },
    {
      key: "email",
      label: t("v2.companyProfile.email"),
      value: data.email || "—",
      copyable: Boolean(data.email),
      copyText: data.email,
    },
  ];

  return (
    <DrawerSection title={t("v2.companyProfile.contactSection")}>
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
