import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseInvoiceLinesSummary } from "../../cases";
import { formatQuoteNumber } from "../garage-case-quote";
import "./garageCaseInvoiceLines.locale";

/** Badge cạnh tiêu đề drawer khi bật hạng mục hóa đơn riêng mà tổng hóa đơn chưa khớp tổng phiếu. */
export function GarageCaseInvoiceWarningBadge({
  summary,
}: {
  summary?: GarageCaseInvoiceLinesSummary | null;
}) {
  const { t } = useV2Translation();
  if (!summary?.enabled || summary.matched) return null;
  const label =
    summary.lineCount === 0
      ? t(
          "v2.garageCaseInvoiceLines.warningBadgeEmpty",
          "Chưa có dịch vụ xuất hóa đơn",
        )
      : `${t("v2.garageCaseInvoiceLines.warningBadge", "Hóa đơn lệch tổng")} ${formatQuoteNumber(summary.difference)}`;
  return (
    <V2Badge
      variant="destructive"
      size="sm"
      data-testid="garage-case-invoice-warning-badge"
    >
      {label}
    </V2Badge>
  );
}
