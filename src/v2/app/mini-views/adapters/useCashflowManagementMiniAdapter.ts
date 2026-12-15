import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useCashflowManagementDetailQuery } from "@/v2/modules/cashflow-vouchers-management/api/queries/useCashflowManagementQueries";
import {
  buildFullOpener,
  formatMiniDate,
  formatMiniMoney,
  useMiniViewLabels,
} from "./miniViewAdapter.helper";

/**
 * Adapter nhẹ cho Giao dịch dòng tiền V2 (`cashflow_management`).
 * Chỉ gọi `cashflowManagementApi.get(id)`.
 */
export const useCashflowManagementMiniAdapter: MiniViewAdapterHook = (
  entry,
) => {
  const { t } = useMiniViewLabels();
  const query = useCashflowManagementDetailQuery(entry.recordId);
  const row = query.data;
  const openFull = buildFullOpener(entry);

  if (query.isPending && !row) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
      tabs: [
        {
          key: "detail",
          label: t("v2.cashflowManagement.drawer.tabBank", "Chi tiết"),
        },
        {
          key: "netoff",
          label: t(
            "v2.cashflowManagement.drawer.tabNetoff",
            "Cấn trừ & liên kết",
          ),
        },
        {
          key: "history",
          label: t("v2.cashflowManagement.drawer.tabHistory", "Lịch sử"),
        },
      ],
    };
  }

  if (!row) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  const code = row.referenceNumber || row.voucherCode;
  const isReceipt = row.creditAmount > 0;
  const accountDisplay =
    row.sourceType === "BANK"
      ? [row.bankCode, row.accountNumber].filter(Boolean).join(" · ") ||
        row.accountName
      : row.accountName;

  return {
    loading: false,
    title: code || entry.title,
    subtitle:
      row.partnerMasterName ||
      row.partnerName ||
      row.correspondentName ||
      entry.subtitle,
    statusLabel: row.netoffStatus ?? row.status,
    summaryFields: [
      {
        label: t("v2.cashflowManagement.columns.transDate", "Ngày"),
        value: formatMiniDate(row.transDate),
      },
      {
        label: isReceipt
          ? t("v2.cashflowManagement.manual.directionIN", "Thu (tiền vào)")
          : t("v2.cashflowManagement.manual.directionOUT", "Chi (tiền ra)"),
        value: formatMiniMoney(row.amount),
        tone: isReceipt ? "success" : "warning",
      },
      {
        label: t("v2.cashflowManagement.columns.account", "Tài khoản / sổ quỹ"),
        value: accountDisplay || "—",
      },
      {
        label: t("v2.cashflowManagement.columns.unnettedAmount", "Chưa cấn"),
        value:
          row.unnettedAmount != null
            ? formatMiniMoney(row.unnettedAmount)
            : "—",
      },
    ],
    detailSections: [
      {
        title: t("v2.cashflowManagement.drawer.tabBank", "Chi tiết"),
        fields: [
          {
            label: t("v2.cashflowManagement.columns.description", "Diễn giải"),
            value: row.description || "—",
            colSpan: 2,
          },
          {
            label: t(
              "v2.cashflowManagement.columns.classification",
              "Phân loại",
            ),
            value: row.cashflowClassification
              ? t(
                  `v2.cashflowVouchers.classification.${row.cashflowClassification}`,
                  row.cashflowClassification,
                )
              : "—",
          },
          {
            label: t("v2.cashflowManagement.columns.purpose", "Mục đích"),
            value: row.cashflowPurpose
              ? t(
                  `v2.cashflowVouchers.purpose.${row.cashflowPurpose}`,
                  row.cashflowPurpose,
                )
              : "—",
          },
        ],
      },
    ],
    notes: row.note || undefined,
    tabs: [
      {
        key: "detail",
        label: t("v2.cashflowManagement.drawer.tabBank", "Chi tiết"),
      },
      {
        key: "netoff",
        label: t(
          "v2.cashflowManagement.drawer.tabNetoff",
          "Cấn trừ & liên kết",
        ),
      },
      {
        key: "history",
        label: t("v2.cashflowManagement.drawer.tabHistory", "Lịch sử"),
      },
    ],
    onOpenFullDrawer: openFull,
  };
};
