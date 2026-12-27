import type { V2ComboSeries, V2RankedBarItem } from "@/v2/shared/components";

import type {
  InvoiceDirection,
  InvoiceOverviewDto,
  InvoiceOverviewPartner,
  InvoiceOverviewPartners,
  InvoiceOverviewTotals,
} from "../invoice.types";

/** Thứ tự chuỗi trong mọi biểu đồ hóa đơn: bán ra trước, mua vào sau. */
export const DASHBOARD_DIRECTIONS: readonly InvoiceDirection[] = ["OUT", "IN"];

export interface InvoiceDashboardKpis {
  /** Bán ra, trước thuế (VND) */
  sales: number;
  /** Mua vào, trước thuế */
  purchases: number;
  /** Bán ra trừ mua vào */
  margin: number;
  vatOut: number;
  vatIn: number;
  /** VAT đầu ra trừ VAT đầu vào */
  vatNet: number;
}

export const toInvoiceKpis = (
  totals: InvoiceOverviewTotals,
): InvoiceDashboardKpis => ({
  sales: totals.out.preVat,
  purchases: totals.in.preVat,
  margin: totals.out.preVat - totals.in.preVat,
  vatOut: totals.out.vat,
  vatIn: totals.in.vat,
  vatNet: totals.out.vat - totals.in.vat,
});

/** Hai cột mỗi tháng; `OUT` là bán ra, `IN` là mua vào. */
export function buildInvoiceMonthSeries(
  months: InvoiceOverviewDto["months"],
  field: "preVat" | "vat",
  labels: { out: string; in: string },
  colors: { in: string; out: string },
): V2ComboSeries[] {
  return [
    {
      key: "OUT",
      type: "bar",
      label: labels.out,
      color: colors.in,
      data: months.map((m) => m.out[field]),
    },
    {
      key: "IN",
      type: "bar",
      label: labels.in,
      color: colors.out,
      data: months.map((m) => m.in[field]),
    },
  ];
}

export function buildInvoicePartnerItems(
  partners: InvoiceOverviewPartners,
  labels: { unnamed: string; others: string },
  onOpen: (partner: InvoiceOverviewPartner) => void,
): V2RankedBarItem[] {
  const items: V2RankedBarItem[] = partners.items.map((partner, index) => ({
    key: partner.taxCode ?? partner.name ?? `partner-${index}`,
    label: partner.name ?? partner.taxCode ?? labels.unnamed,
    value: partner.amount,
    onSelect:
      partner.taxCode || partner.name ? () => onOpen(partner) : undefined,
  }));
  if (partners.others > 0) {
    items.push({
      key: "others",
      label: labels.others,
      value: partners.others,
      muted: true,
    });
  }
  return items;
}
