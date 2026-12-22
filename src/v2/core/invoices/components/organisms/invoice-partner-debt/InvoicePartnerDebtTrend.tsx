import * as React from "react";
import { DrawerSection, V2Text } from "@/v2/shared/components";
import {
  V2BarChart,
  V2ComboChart,
} from "@/v2/shared/components/organisms/v2-chart";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceDirection } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import type { InvoicePartnerDebtMonth } from "../../../domain/invoicePartnerInsights.types";
import {
  directionLabel,
  formatDebtRate,
  toMonthLabel,
} from "./invoicePartnerDebt.rule";

const K = "v2.invoices.partnerDebt";

/** Phát sinh, tiền về và dư cuối tháng; dưới là tỷ lệ thu theo tháng xuất hóa đơn. */
export const InvoicePartnerDebtTrend: React.FC<{
  months: InvoicePartnerDebtMonth[];
  direction: InvoiceDirection;
}> = ({ months, direction }) => {
  const { t } = useV2Translation();
  const label = directionLabel(t, direction);
  const trendTitle = t(`${K}.trendTitle`, "Biến động theo tháng");
  const rateTitle = label(
    "rateTitle",
    "Tỷ lệ thu theo tháng hóa đơn",
    "Tỷ lệ trả theo tháng hóa đơn",
  );
  // Tháng không xuất hóa đơn thì không có tỷ lệ, bỏ qua thay vì vẽ 0%.
  const rated = months.filter((item) => item.collectionRate != null);
  return (
    <>
      <DrawerSection title={trendTitle}>
        <V2ComboChart
          labels={months.map((item) => toMonthLabel(item.month))}
          series={[
            {
              key: "invoiced",
              type: "bar",
              label: t(`${K}.invoicedMonth`, "Phát sinh"),
              data: months.map((item) => item.invoiced),
            },
            {
              key: "collected",
              type: "bar",
              label: label(
                "collectedMonth",
                "Đã thu trong tháng",
                "Đã trả trong tháng",
              ),
              data: months.map((item) => item.collected),
            },
            {
              key: "balance",
              type: "line",
              label: t(`${K}.balance`, "Dư cuối tháng"),
              data: months.map((item) => item.balance),
            },
          ]}
          formatValue={formatInvoiceMoney}
          ariaLabel={trendTitle}
        />
      </DrawerSection>
      {rated.length > 0 && (
        <DrawerSection
          title={rateTitle}
          titleExtra={
            <V2Text
              variant="caption"
              color="muted"
              className="normal-case tracking-normal"
            >
              {t(
                `${K}.rateHint`,
                "Phần đã thanh toán của các hóa đơn xuất trong tháng",
              )}
            </V2Text>
          }
        >
          <V2BarChart
            labels={rated.map((item) => toMonthLabel(item.month))}
            series={[
              {
                key: "rate",
                label: label("rate", "Tỷ lệ thu", "Tỷ lệ trả"),
                data: rated.map((item) => item.collectionRate ?? 0),
              },
            ]}
            formatValue={formatDebtRate}
            ariaLabel={rateTitle}
            height={180}
          />
        </DrawerSection>
      )}
    </>
  );
};
InvoicePartnerDebtTrend.displayName = "InvoicePartnerDebtTrend";
