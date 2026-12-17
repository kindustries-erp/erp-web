import * as React from "react";
import { V2StatCard } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  toMillion,
  type InvoiceDashboardKpis as Kpis,
} from "../../../domain/rules/invoiceDashboard.logic";

interface Props {
  kpis: Kpis;
}

const formatMillion = (value: number) =>
  toMillion(value).toLocaleString("vi-VN");

/** Bốn thẻ KPI tháng này; số liệu lấy từ API thống kê, không có tỷ lệ so kỳ trước nên không hiển thị trend */
export const InvoiceDashboardKpis: React.FC<Props> = ({ kpis }) => {
  const { t } = useV2Translation();
  const unit = t("v2.invoices.dashboard.millionUnit", "triệu ₫");

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <V2StatCard
        label={t("v2.invoices.dashboard.kpiSales", "Doanh số bán ra")}
        value={formatMillion(kpis.sales)}
        unit={unit}
      />
      <V2StatCard
        label={t("v2.invoices.dashboard.kpiPurchases", "Chi phí mua vào")}
        value={formatMillion(kpis.purchases)}
        unit={unit}
      />
      <V2StatCard
        label={t("v2.invoices.dashboard.kpiVatOut", "VAT đầu ra")}
        value={formatMillion(kpis.vatOut)}
        unit={unit}
      />
      <V2StatCard
        label={t("v2.invoices.dashboard.kpiVatNet", "VAT phải nộp ròng")}
        value={formatMillion(kpis.vatNet)}
        unit={unit}
      />
    </div>
  );
};
