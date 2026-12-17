import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useGarageCashflowDetailQuery } from "@/v2/modules/cashflow-vouchers-garage/api/queries/useGarageCashflowQueries";
import {
  buildFullOpener,
  formatMiniDate,
  formatMiniMoney,
  useMiniViewLabels,
} from "./miniViewAdapter.helper";

/**
 * Adapter nhẹ cho Phiếu thu chi Garage (`cashflow_voucher`).
 * Chỉ gọi `garageCashflowApi.get(id)` — KHÔNG gọi allocations/cấn trừ.
 */
export const useCashflowMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useMiniViewLabels();
  const query = useGarageCashflowDetailQuery(entry.recordId);
  const rec = query.data;

  const openFull = buildFullOpener(entry);

  if (query.isPending && !rec) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
      tabs: [
        { key: "detail", label: "Chi tiết" },
        { key: "allocations", label: "Trừ công nợ" },
      ],
    };
  }

  if (!rec) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  return {
    loading: false,
    title: rec.voucherCode || entry.title,
    subtitle:
      [rec.licensePlate, rec.partnerName].filter(Boolean).join(" · ") ||
      entry.subtitle,
    statusLabel: rec.status,
    summaryFields: [
      {
        label: "Loại phiếu",
        value: rec.voucherType === "RECEIPT" ? "Thu" : "Chi",
      },
      { label: "Số tiền", value: formatMiniMoney(rec.amount) },
      { label: "Đối tượng", value: rec.partnerName || "—" },
      { label: "Ngày GD", value: formatMiniDate(rec.transDate) },
    ],
    detailSections: [
      {
        title: t("v2.miniView.docTypes.cashflow_voucher", "Phiếu thu chi"),
        fields: [
          { label: "Biển số", value: rec.licensePlate || "—" },
          { label: "Hình thức", value: rec.paymentMethod || "—" },
          { label: "Nhóm nộp/nhận", value: rec.payerType || "—" },
        ],
      },
    ],
    notes: rec.paymentContent || rec.note || undefined,
    tabs: [
      { key: "detail", label: "Chi tiết" },
      { key: "allocations", label: "Trừ công nợ" },
    ],
    onOpenFullDrawer: openFull,
  };
};
