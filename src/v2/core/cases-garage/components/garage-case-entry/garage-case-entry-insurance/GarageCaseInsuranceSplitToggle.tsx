import { V2Stack, V2Switch, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageCaseInsuranceSplitToggleProps {
  checked: boolean;
  editable: boolean;
  /** Thuế suất VAT mặc định (%) đang áp dụng cho phiếu. */
  defaultVatRate?: number | null;
  onChange: (checked: boolean) => void;
}

/** Công tắc "Tính thuế phần BH/khách trả" của phiếu NATIVE xe bảo hiểm. */
export function GarageCaseInsuranceSplitToggle({
  checked,
  editable,
  defaultVatRate,
  onChange,
}: GarageCaseInsuranceSplitToggleProps) {
  const { t } = useV2Translation();
  const label = t(
    "v2.garageCaseEntry.insuranceSection.splitWithTaxLabel",
    "Tính thuế phần BH/khách trả",
  );

  return (
    <V2Stack
      gap="sm"
      className="flex-row flex-wrap items-center"
      data-testid="garage-case-insurance-split-tax"
    >
      <V2Text variant="label" className="text-foreground">
        {label}
      </V2Text>
      {editable ? (
        <V2Switch
          aria-label={label}
          checked={checked}
          onCheckedChange={onChange}
        />
      ) : (
        <V2Text variant="body" weight="medium">
          {checked
            ? t("v2.garageCaseEntry.quote.yes", "Có")
            : t("v2.garageCaseEntry.quote.no", "Không")}
        </V2Text>
      )}
      <V2Text variant="caption" color="muted">
        {t("v2.garageCaseEntry.insuranceSection.splitWithTaxHint", {
          defaultValue:
            'Mặc định theo "Khách muốn xuất hóa đơn"; dòng không có VAT thì dùng mức mặc định {{rate}}%',
          rate: defaultVatRate ?? "—",
        })}
      </V2Text>
    </V2Stack>
  );
}
