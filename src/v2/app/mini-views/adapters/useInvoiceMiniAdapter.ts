import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useInvoiceDetailQuery } from "@/v2/modules/invoices-finance/api/queries/useInvoiceDetailQuery";
import {
  buildFullOpener,
  formatMiniDate,
  formatMiniMoney,
  useMiniViewLabels,
} from "./miniViewAdapter.helper";

/**
 * Adapter nhẹ cho Hóa đơn điện tử V2 (`invoice`).
 * Chỉ gọi `financeInvoiceV2Api.get(id)` — KHÔNG gọi cấn trừ hay công nợ.
 */
export const useInvoiceMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useMiniViewLabels();
  const query = useInvoiceDetailQuery(entry.recordId);
  const inv = query.data;

  const openFull = buildFullOpener(entry);

  if (query.isPending && !inv) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
      tabs: [
        { key: "info", label: t("v2.invoices.detail.tabInfo", "Thông tin") },
        {
          key: "partner",
          label: t("v2.invoices.detail.tabPartner", "Đối tượng"),
        },
        {
          key: "documents",
          label: t("v2.invoices.detail.tabDocuments", "Tài liệu"),
        },
      ],
    };
  }

  if (!inv) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  const code = inv.serialNo
    ? `${inv.serialNo}-${inv.invoiceNo}`
    : inv.invoiceNo;

  return {
    loading: false,
    title: code || entry.title,
    subtitle: inv.partner || entry.subtitle,
    statusLabel: inv.status || inv.posting,
    summaryFields: [
      {
        label: t("v2.invoices.fields.partner", "Đối tượng"),
        value: inv.partner || "—",
      },
      {
        label: t("v2.invoices.fields.date", "Ngày HĐ"),
        value: formatMiniDate(inv.invoiceDate),
      },
      {
        label: t("v2.invoices.fields.total", "Tổng cộng"),
        value: formatMiniMoney(inv.total),
      },
      {
        label: t("v2.invoices.fields.taxCode", "MST"),
        value: inv.taxCode || "—",
      },
    ],
    detailSections: [
      {
        title: t("v2.invoices.detail.tabInfo", "Thông tin"),
        fields: [
          {
            label: "Loại",
            value: inv.direction === "OUT" ? "Bán ra" : "Mua vào",
          },
          { label: "Tiền trước thuế", value: formatMiniMoney(inv.preVat) },
          { label: "Thuế VAT", value: formatMiniMoney(inv.vat) },
          { label: "Đã thanh toán", value: formatMiniMoney(inv.paid) },
        ],
      },
    ],
    notes: inv.note || inv.notes || undefined,
    tabs: [
      { key: "info", label: t("v2.invoices.detail.tabInfo", "Thông tin") },
      {
        key: "partner",
        label: t("v2.invoices.detail.tabPartner", "Đối tượng"),
      },
      {
        key: "documents",
        label: t("v2.invoices.detail.tabDocuments", "Tài liệu"),
      },
    ],
    onOpenFullDrawer: openFull,
  };
};
