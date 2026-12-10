import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useCaseDetailQuery } from "@/v2/modules/cases-garage/api/queries/useCaseDetailQueries";
import {
  buildFullOpener,
  formatMiniDate,
  formatMiniMoney,
  useMiniViewLabels,
} from "./miniViewAdapter.helper";

/**
 * Adapter nhẹ cho Phiếu dịch vụ Garage (`garage_case`).
 * Chỉ gọi `casesApi.detail(id)` — KHÔNG gọi financials, settlements hay gross-profit.
 */
export const useGarageCaseMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useMiniViewLabels();
  const query = useCaseDetailQuery(entry.recordId);
  const data = query.data;

  const openFull = buildFullOpener(entry);

  if (query.isPending && !data) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
      tabs: [
        {
          key: "detail",
          label: t("v2.garageCasesPage.tabs.detail", "Chi tiết"),
        },
        {
          key: "financials",
          label: t("v2.garageCasesPage.tabs.financials", "Tài chính"),
        },
      ],
    };
  }

  if (!data) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  return {
    loading: false,
    title: data.caseCode || entry.title,
    subtitle:
      [data.licensePlate, data.customerName].filter(Boolean).join(" · ") ||
      entry.subtitle,
    statusLabel: data.statusName || data.status,
    summaryFields: [
      {
        label: t("v2.garageCases.fields.licensePlate", "Biển số"),
        value: data.licensePlate || "—",
      },
      {
        label: t("v2.garageCases.fields.customer", "Khách hàng"),
        value: data.customerName || "—",
      },
      {
        label: t("v2.garageCases.fields.total", "Tổng tiền"),
        value: formatMiniMoney(data.totalAmountWithTax),
      },
      {
        label: t("v2.garageCases.fields.advisor", "Cố vấn"),
        value: data.advisorName || "—",
      },
    ],
    detailSections: [
      {
        title: t("v2.miniView.docTypes.garage_case", "Phiếu dịch vụ"),
        fields: [
          { label: "SĐT", value: data.customerPhone || "—" },
          {
            label: "Dòng xe",
            value:
              [data.vehicleBrandName, data.vehicleModelName]
                .filter(Boolean)
                .join(" ") || "—",
          },
          { label: "Ngày nhận", value: formatMiniDate(data.receivedAt) },
          { label: "Đã thu", value: formatMiniMoney(data.paidAmount) },
          { label: "Còn lại", value: formatMiniMoney(data.outstandingAmount) },
        ],
      },
    ],
    lineItems: (data.services ?? []).map((s) => ({
      id: s.id,
      name: s.description || s.productName || "—",
      qty: s.quantity ?? undefined,
      total: formatMiniMoney(
        s.amountWithTax ?? s.serviceAmount ?? s.partsAmount,
      ),
    })),
    notes: data.internalNotes || data.requestDescription || undefined,
    tabs: [
      { key: "detail", label: "Chi tiết" },
      { key: "financials", label: "Tài chính" },
    ],
    onOpenFullDrawer: openFull,
  };
};
