import * as React from "react";
import { format, parseISO } from "date-fns";
import { DebtAgingBuckets } from "@/v2/core/debts";
import { DrawerSection, V2StatCard, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceDirection } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import type { InvoicePartnerDebt } from "../../../domain/invoicePartnerInsights.types";
import { InvoicePartnerDebtNotes } from "./InvoicePartnerDebtNotes";
import { InvoicePartnerDebtTrend } from "./InvoicePartnerDebtTrend";
import { directionLabel, formatDebtRate } from "./invoicePartnerDebt.rule";

const K = "v2.invoices.partnerDebt";

export interface InvoicePartnerDebtAnalysisProps {
  data: InvoicePartnerDebt;
  direction: InvoiceDirection;
  /** Mở màn ghép hóa đơn điều chỉnh; bỏ trống khi không có quyền sửa */
  onOpenMatching?: () => void;
}

/** Phân tích công nợ của một đối tác: thẻ tổng, ghi chú cần xem lại, tuổi nợ và biến động tháng. */
export const InvoicePartnerDebtAnalysis: React.FC<
  InvoicePartnerDebtAnalysisProps
> = ({ data, direction, onOpenMatching }) => {
  const { t } = useV2Translation();
  const { totals } = data;
  const label = directionLabel(t, direction);
  if (!totals.invoiceCount && !data.months.length)
    return (
      <DrawerSection title={t(`${K}.title`, "Phân tích công nợ")}>
        <V2Text as="p" color="muted">
          {t(`${K}.empty`, "Chưa có hóa đơn nào để phân tích")}
        </V2Text>
      </DrawerSection>
    );
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <V2StatCard
          label={label("invoiced", "Phải thu", "Phải trả")}
          value={formatInvoiceMoney(totals.invoiced)}
        />
        <V2StatCard
          label={label("collected", "Đã thu", "Đã trả")}
          value={formatInvoiceMoney(totals.collected)}
        />
        <V2StatCard
          label={t(`${K}.remaining`, "Còn lại")}
          value={formatInvoiceMoney(totals.remaining)}
        />
        <V2StatCard
          label={label("rate", "Tỷ lệ thu", "Tỷ lệ trả")}
          value={formatDebtRate(totals.collectionRate)}
        />
      </div>
      <InvoicePartnerDebtNotes
        notes={data.notes}
        direction={direction}
        onOpenMatching={onOpenMatching}
      />
      <DrawerSection
        title={t(`${K}.agingTitle`, "Tuổi nợ")}
        titleExtra={
          <V2Text
            variant="caption"
            color="muted"
            className="normal-case tracking-normal"
          >
            {t(`${K}.agingHint`, {
              defaultValue: "Tính từ ngày hóa đơn đến {{date}}",
              date: format(parseISO(data.asOf), "dd/MM/yyyy"),
            })}
          </V2Text>
        }
      >
        <DebtAgingBuckets amounts={data.aging} />
      </DrawerSection>
      <InvoicePartnerDebtTrend months={data.months} direction={direction} />
    </div>
  );
};
InvoicePartnerDebtAnalysis.displayName = "InvoicePartnerDebtAnalysis";
