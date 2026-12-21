import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceDirection } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import type {
  InvoicePartnerDebt,
  InvoicePartnerDebtNote,
} from "../../../domain/invoicePartnerInsights.types";

const K = "v2.invoices.partnerDebt";

/** Những khoản làm số công nợ lệch phép trừ đơn giản; không có khoản nào thì ẩn. */
export const InvoicePartnerDebtNotes: React.FC<{
  notes: InvoicePartnerDebt["notes"];
  direction: InvoiceDirection;
  /** Mở màn ghép hóa đơn điều chỉnh; bỏ trống khi không có quyền sửa */
  onOpenMatching?: () => void;
}> = ({ notes, direction, onOpenMatching }) => {
  const { t } = useV2Translation();
  const line = (key: string, text: string, note: InvoicePartnerDebtNote) =>
    note.count > 0
      ? t(`${K}.${key}`, {
          defaultValue: text,
          count: note.count,
          amount: formatInvoiceMoney(note.amount),
        })
      : null;
  const lines = [
    line(
      "unmatchedReduction",
      "{{count}} HĐ điều chỉnh giảm chưa ghép với HĐ gốc: {{amount}}, đã trừ vào Còn lại nhưng không nằm trong nhóm tuổi nợ nào",
      notes.unmatchedReduction,
    ),
    direction === "OUT"
      ? line(
          "overCollectedOut",
          "{{count}} HĐ thu vượt giá trị: {{amount}}",
          notes.overCollected,
        )
      : line(
          "overCollectedIn",
          "{{count}} HĐ trả vượt giá trị: {{amount}}",
          notes.overCollected,
        ),
    line(
      "inactiveInvoices",
      "{{count}} HĐ bị thay thế/hủy vẫn đang gắn tiền: {{amount}}, chưa tính vào các số trên",
      notes.inactiveInvoices,
    ),
    notes.offsetImbalance
      ? t(`${K}.offsetImbalance`, {
          defaultValue:
            "Điều chỉnh ghép với HĐ ngoài phạm vi đối tác này: {{amount}}",
          amount: formatInvoiceMoney(notes.offsetImbalance),
        })
      : null,
  ].filter((item): item is string => Boolean(item));
  if (!lines.length) return null;
  return (
    <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
      <V2Text as="span" variant="body-sm" weight="medium" className="block">
        {t(`${K}.notesTitle`, "Cần xem lại")}
      </V2Text>
      {lines.map((text) => (
        <V2Text as="span" key={text} variant="body-sm" className="block">
          {text}
        </V2Text>
      ))}
      {onOpenMatching && notes.unmatchedReduction.count > 0 && (
        <V2Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2 min-h-11 sm:min-h-0"
          onClick={onOpenMatching}
        >
          {t("v2.invoices.adjustmentMatch.title", "Ghép hóa đơn điều chỉnh")}
        </V2Button>
      )}
    </V2AlertBanner>
  );
};
InvoicePartnerDebtNotes.displayName = "InvoicePartnerDebtNotes";
