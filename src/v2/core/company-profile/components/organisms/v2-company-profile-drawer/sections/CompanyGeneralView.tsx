import {
  DrawerSection,
  V2DrawerRowList,
  V2Text,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CompanyProfileFormValues } from "../../../../domain/rules/company-profile-form.rules";

interface CompanyGeneralViewProps {
  data: CompanyProfileFormValues;
}

export function CompanyGeneralView({ data }: CompanyGeneralViewProps) {
  const { t } = useV2Translation();

  const rows: DrawerRowConfig[] = [
    {
      key: "companyName",
      label: t("v2.companyProfile.companyName"),
      value: data.companyName || "—",
    },
    {
      key: "shortName",
      label: t("v2.companyProfile.shortName"),
      value: data.shortName || "—",
    },
    {
      key: "taxCode",
      label: t("v2.companyProfile.taxCode"),
      value: data.taxCode ? (
        <V2Text variant="code">{data.taxCode}</V2Text>
      ) : (
        "—"
      ),
      copyable: Boolean(data.taxCode),
      copyText: data.taxCode,
    },
    {
      key: "address",
      label: t("v2.companyProfile.address"),
      value: data.address || "—",
      multiline: true,
    },
  ];

  return (
    <DrawerSection title={t("v2.companyProfile.generalSection")}>
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
