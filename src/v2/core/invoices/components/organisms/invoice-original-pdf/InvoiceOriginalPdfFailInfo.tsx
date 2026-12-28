import * as React from "react";
import { formatDateTimeParts, V2Badge, V2Text } from "@/v2/shared/components";
import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge/V2Badge.type";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceOriginalPdfState,
  InvoicePdfFailKind,
} from "./InvoiceOriginalPdfSection.type";

const K = "v2.invoices.originalPdf.failKind";

const KIND: Record<
  InvoicePdfFailKind,
  { variant: V2BadgeVariantType; label: string; hint: string }
> = {
  retryable: {
    variant: "warning",
    label: "Sẽ tự thử lại",
    hint: "Lỗi tạm từ cổng NCC, hệ thống tự tải lại sau.",
  },
  manual: {
    variant: "destructive",
    label: "Cần tải tay",
    hint: "Cổng NCC không cho tải tự động. Mở cổng tra cứu, tải PDF rồi bấm Tải lên PDF gốc.",
  },
  not_found: {
    variant: "secondary",
    label: "Cổng không có HĐ",
    hint: "Cổng NCC báo không có hóa đơn với mã tra cứu này. Kiểm lại mã hoặc liên hệ người bán.",
  },
};

/** Loại lỗi, gợi ý xử lý và số lần đã thử của lần tải PDF gốc gần nhất. */
export const InvoiceOriginalPdfFailInfo: React.FC<{
  state: InvoiceOriginalPdfState;
}> = ({ state }) => {
  const { t } = useV2Translation();
  const kind = state.pdfFailKind ? KIND[state.pdfFailKind] : null;
  const attempts = state.pdfAttempts ?? 0;
  const at = formatDateTimeParts(state.pdfAttemptedAt);

  return (
    <div className="flex flex-col gap-1.5">
      {kind && (
        <div className="flex flex-wrap items-center gap-2">
          <V2Badge variant={kind.variant}>
            {t(`${K}.${state.pdfFailKind}`, kind.label)}
          </V2Badge>
          <V2Text variant="body-sm" color="muted">
            {t(`${K}.${state.pdfFailKind}Hint`, kind.hint)}
          </V2Text>
        </div>
      )}
      {(attempts > 0 || at) && (
        <V2Text variant="helper">
          {t("v2.invoices.originalPdf.attempts", {
            defaultValue: "Đã thử tự động {{count}} lần, gần nhất {{at}}",
            count: attempts,
            at: at ? [at.date, at.time].filter(Boolean).join(" ") : "—",
          })}
        </V2Text>
      )}
    </div>
  );
};
InvoiceOriginalPdfFailInfo.displayName = "InvoiceOriginalPdfFailInfo";
