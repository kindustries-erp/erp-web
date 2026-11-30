import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

const SIGNERS = [
  ["director", "Giám đốc"],
  ["accountant", "Kế toán dịch vụ"],
  ["serviceManager", "Trưởng phòng dịch vụ"],
  ["advisor", "Cố vấn dịch vụ"],
] as const;

/** Ô chữ ký cuối báo giá. */
export function GarageQuoteSignatures() {
  const { t } = useV2Translation();
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-border-light pt-3 text-center md:grid-cols-4">
      {SIGNERS.map(([key, fallback]) => (
        <V2Stack key={key} gap="xs">
          <V2Text variant="caption" weight="semibold" className="uppercase">
            {t(`v2.garageCases.quote.signers.${key}`, fallback)}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t("v2.garageCases.quote.signatureNote", "(Ký, ghi rõ họ tên)")}
          </V2Text>
        </V2Stack>
      ))}
    </div>
  );
}
