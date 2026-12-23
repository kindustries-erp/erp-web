import {
  DrawerSection,
  V2DrawerRowList,
  V2RadioCardGroup,
  V2RadioCardLayout,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../../domain/company-profile.enum";
import {
  V2_ACCOUNTING_REGIMES,
  type V2AccountingRegime,
} from "../../../../domain/entities/company-profile.entity";

interface CompanyAccountingSectionProps {
  value: V2AccountingRegime;
  editing: boolean;
  onChange: (
    key: CompanyProfileFieldKey.ACCOUNTING_REGIME,
    value: V2AccountingRegime,
  ) => void;
}

/** Chế độ kế toán: quyết định mẫu báo cáo tài chính mặc định (B01/B02/B03). */
export function CompanyAccountingSection({
  value,
  editing,
  onChange,
}: CompanyAccountingSectionProps) {
  const { t } = useV2Translation();
  const label = (r: V2AccountingRegime) => t(`v2.companyProfile.regime.${r}`);

  return (
    <DrawerSection title={t("v2.companyProfile.accountingSection")}>
      {editing ? (
        <V2RadioCardGroup<V2AccountingRegime>
          name="accountingRegime"
          ariaLabel={t("v2.companyProfile.accountingRegime")}
          layout={V2RadioCardLayout.STACK}
          value={value}
          onValueChange={(v) =>
            onChange(CompanyProfileFieldKey.ACCOUNTING_REGIME, v)
          }
          options={V2_ACCOUNTING_REGIMES.map((r) => ({
            value: r,
            label: label(r),
            description: t(`v2.companyProfile.regimeHint.${r}`),
          }))}
        />
      ) : (
        <V2DrawerRowList
          rows={[
            {
              key: "accountingRegime",
              label: t("v2.companyProfile.accountingRegime"),
              value: label(value),
            },
          ]}
        />
      )}
    </DrawerSection>
  );
}
