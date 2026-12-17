import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./garageCasePrint.locale";

export interface GaragePrintHeaderProps {
  companyName?: string | null;
  address?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
}

/** Đầu bản in: tên, địa chỉ, hotline công ty bên trái, logo bên phải. */
export function GaragePrintHeader({
  companyName,
  address,
  phone,
  logoUrl,
}: GaragePrintHeaderProps) {
  const { t } = useV2Translation();
  if (!companyName?.trim()) return null;
  return (
    <header
      data-testid="garage-print-header"
      className="mb-1 flex items-start justify-between gap-3 text-[10px] leading-[1.4]"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold uppercase">{companyName.trim()}</p>
        {address?.trim() && (
          <p>
            {t("v2.garageCasePrint.company.address", "Địa chỉ")}:{" "}
            {address.trim()}
          </p>
        )}
        {phone?.trim() && (
          <p>
            {t("v2.garageCasePrint.company.phone", "Hotline")}: {phone.trim()}
          </p>
        )}
      </div>
      {logoUrl ? (
        <V2Image
          loading="eager"
          src={logoUrl}
          alt={companyName}
          className="h-14 max-w-40 shrink-0 object-contain"
        />
      ) : null}
    </header>
  );
}
