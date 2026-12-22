import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./garageCasePrint.locale";

export interface GaragePrintHeaderProps {
  companyName?: string | null;
  address?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
}

/**
 * Tách địa chỉ nhiều chi nhánh thành từng dòng: ngăn bằng xuống dòng, `;` hoặc `|`
 * (ví dụ `CN1: 66 Phổ Quang...; CN2: 554 Lê Văn Lương...`).
 */
export const splitPrintAddress = (address?: string | null) =>
  (address ?? "")
    .split(/[\n;|]/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * Đầu bản in: tên, địa chỉ, hotline công ty bên trái, logo bên phải. Cỡ chữ, khoảng dòng và cỡ logo
 * đọc từ biến CSS `--gp-*` do bản in đặt; không có thì dùng cỡ mặc định.
 */
export function GaragePrintHeader({
  companyName,
  address,
  phone,
  logoUrl,
}: GaragePrintHeaderProps) {
  const { t } = useV2Translation();
  if (!companyName?.trim()) return null;
  const addressLines = splitPrintAddress(address);
  const addressLabel = t("v2.garageCasePrint.company.address", "Địa chỉ");
  return (
    <header
      data-testid="garage-print-header"
      className="mb-1 flex items-start justify-between gap-3 text-[length:var(--gp-head-fs,10px)] leading-[var(--gp-head-lh,1.4)]"
    >
      <div className="min-w-0 flex-1 pl-[var(--gp-head-pl,0px)] pt-[var(--gp-head-pt,0px)]">
        <p className="text-[length:var(--gp-head-fs,12px)] font-bold uppercase">
          {companyName.trim()}
        </p>
        {addressLines.length === 1 && (
          <p>
            {addressLabel}: {addressLines[0]}
          </p>
        )}
        {addressLines.length > 1 &&
          addressLines.map((line) => <p key={line}>{line}</p>)}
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
          className="mr-[var(--gp-logo-mr,0px)] h-[var(--gp-logo-h,3.5rem)] max-w-[var(--gp-logo-w,10rem)] shrink-0 object-contain object-right"
        />
      ) : null}
    </header>
  );
}
