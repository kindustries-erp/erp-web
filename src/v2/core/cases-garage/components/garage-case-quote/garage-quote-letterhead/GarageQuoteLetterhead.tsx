import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageQuoteLetterheadProps {
  companyName: string | null | undefined;
  taxCode?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  logoUrl?: string;
}

/** Đầu công ty trên báo giá. Dòng nào chưa khai báo thì ẩn; thiếu tên công ty thì ẩn cả khối. */
export function GarageQuoteLetterhead(props: GarageQuoteLetterheadProps) {
  const { t } = useV2Translation();
  const companyName = props.companyName?.trim();
  if (!companyName) return null;

  const lines = [
    [t("v2.garageCases.quote.company.taxCode", "MST"), props.taxCode],
    [t("v2.garageCases.quote.company.address", "Địa chỉ"), props.address],
    [t("v2.garageCases.quote.company.phone", "Điện thoại"), props.phone],
    [t("v2.garageCases.quote.company.email", "Email"), props.email],
  ].filter(([, value]) => value?.trim());

  return (
    <V2Stack
      className="flex-row items-start justify-between gap-4"
      data-testid="garage-quote-letterhead"
    >
      <V2Stack gap="xs" className="min-w-0 flex-1">
        <V2Text variant="body-sm" weight="bold" className="uppercase">
          {companyName}
        </V2Text>
        {lines.map(([label, value]) => (
          <V2Text key={label} variant="caption" color="muted">
            {label}: {value?.trim()}
          </V2Text>
        ))}
      </V2Stack>
      {props.logoUrl ? (
        <img
          src={props.logoUrl}
          alt={companyName}
          className="h-14 max-w-40 shrink-0 object-contain"
        />
      ) : null}
    </V2Stack>
  );
}
