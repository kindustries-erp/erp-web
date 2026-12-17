import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseInsuranceFigures } from "../garageCaseInsuranceSplit.helper";

/** Ô "Bảo hiểm trả" của phiếu NATIVE: server tự tính từ sau chế tài, chỉ hiển thị kèm công thức. */
export function GarageCaseInsurerAutoField({
  figures,
}: {
  figures: GarageCaseInsuranceFigures;
}) {
  const { t } = useV2Translation();
  return (
    <div data-testid="garage-case-insurer-auto">
      <V2Text
        variant="body"
        weight="semibold"
        className="min-h-8 content-center"
      >
        {formatFullCurrency(figures.insurer)}
      </V2Text>
      <V2Text variant="caption" color="muted" className="mt-1 block">
        {figures.withTax
          ? t("v2.garageCaseEntry.insuranceSection.insurerPayAuto", {
              defaultValue: "Tự tính = (3) Sau chế tài × (1 + thuế {{rate}}%)",
              rate: figures.ratePercent.toLocaleString("vi-VN"),
            })
          : t(
              "v2.garageCaseEntry.insuranceSection.insurerPayAutoNoTax",
              "Tự tính = (3) Sau chế tài (không thuế)",
            )}
      </V2Text>
    </div>
  );
}
