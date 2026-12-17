import { ExternalLink } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { describeSuggestedAccounting } from "@/v2/core/posting-rules";
import type { CashflowManagementDetail } from "../../../api/dtos/cashflowManagement.dto";

export interface CashflowCompareSlot {
  id: string;
  record?: CashflowManagementDetail;
  loading?: boolean;
  error?: string | null;
}

export interface CashflowCompareViewProps {
  slots: CashflowCompareSlot[];
  onOpenDetail?: (id: string) => void;
  compact?: boolean;
}

const TOTAL_SLOTS = 3;

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value) ? `${formatAmount(value)} ₫` : "—";

const formatDate = (iso: string | null | undefined) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—";

/** Bảng 4 cột so sánh tối đa 3 giao dịch dòng tiền. */
export function CashflowCompareView({
  slots,
  onOpenDetail,
  compact = false,
}: CashflowCompareViewProps) {
  const { t } = useV2Translation();
  const columns = Array.from({ length: TOTAL_SLOTS }, (_, i) => slots[i]);
  const pad = compact ? "px-2.5 py-1.5" : "px-3 py-2";

  const rows: Array<{
    key: string;
    label: string;
    render: (r: CashflowManagementDetail) => React.ReactNode;
  }> = [
    {
      key: "source",
      label: t("v2.cashflowManagement.compare.source", "Nguồn tiền"),
      render: (r) =>
        t(
          `v2.cashflowManagement.tabs.${r.sourceType}`,
          r.sourceType === "BANK" ? "Ngân hàng" : "Sổ quỹ",
        ),
    },
    {
      key: "account",
      label: t("v2.cashflowManagement.columns.account", "Tài khoản / sổ quỹ"),
      render: (r) =>
        r.sourceType === "BANK"
          ? [r.bankCode, r.accountNumber].filter(Boolean).join(" · ") ||
            r.accountName ||
            "—"
          : r.accountName || "—",
    },
    {
      key: "transDate",
      label: t("v2.cashflowManagement.columns.transDate", "Ngày"),
      render: (r) => formatDate(r.transDate) || "—",
    },
    {
      key: "direction",
      label: t("v2.cashflowManagement.manual.direction", "Loại"),
      render: (r) =>
        r.creditAmount > 0
          ? t("v2.cashflowManagement.manual.directionIN", "Thu (tiền vào)")
          : t("v2.cashflowManagement.manual.directionOUT", "Chi (tiền ra)"),
    },
    {
      key: "amount",
      label: t("v2.cashflowManagement.manual.amount", "Số tiền"),
      render: (r) => (
        <span className="font-semibold tabular-nums">
          {formatMoney(r.amount)}
        </span>
      ),
    },
    {
      key: "balance",
      label: t("v2.cashflowManagement.columns.balance", "Số dư"),
      render: (r) => (
        <span className="tabular-nums">{formatMoney(r.balance)}</span>
      ),
    },
    {
      key: "unnettedAmount",
      label: t("v2.cashflowManagement.columns.unnettedAmount", "Chưa cấn"),
      render: (r) => (
        <span className="tabular-nums">{formatMoney(r.unnettedAmount)}</span>
      ),
    },
    {
      key: "partner",
      label: t("v2.cashflowManagement.columns.partner", "Đối tác"),
      render: (r) =>
        r.partnerMasterName || r.partnerName || r.correspondentName || "—",
    },
    {
      key: "classification",
      label: t("v2.cashflowManagement.columns.classification", "Phân loại"),
      render: (r) =>
        r.cashflowClassification
          ? t(
              `v2.cashflowVouchers.classification.${r.cashflowClassification}`,
              r.cashflowClassification,
            )
          : "—",
    },
    {
      key: "purpose",
      label: t("v2.cashflowManagement.columns.purpose", "Mục đích"),
      render: (r) =>
        r.cashflowPurpose
          ? t(
              `v2.cashflowVouchers.purpose.${r.cashflowPurpose}`,
              r.cashflowPurpose,
            )
          : "—",
    },
    {
      key: "accounting",
      label: t("v2.cashflowManagement.columns.accounting", "Tài khoản"),
      render: (r) =>
        describeSuggestedAccounting(
          r.suggestedAccounting,
          r.creditAmount > 0 ? "IN" : "OUT",
          t,
        ) || "—",
    },
    {
      key: "linkedInvoices",
      label: t("v2.cashflowManagement.columns.invoice", "Hóa đơn"),
      render: (r) =>
        r.linkedInvoices?.length
          ? r.linkedInvoices
              .map((inv) =>
                [inv.serialNo, inv.invoiceNo].filter(Boolean).join("-"),
              )
              .join(", ")
          : "—",
    },
    {
      key: "description",
      label: t("v2.cashflowManagement.columns.description", "Diễn giải"),
      render: (r) => r.description || "—",
    },
    {
      key: "note",
      label: t("v2.cashflowManagement.manual.labels", "Ghi chú"),
      render: (r) => r.note || "—",
    },
  ];

  return (
    <div
      data-testid="cashflow-compare-grid"
      className="overflow-x-auto rounded-lg border border-border bg-card"
    >
      <div className="min-w-[680px]">
        <div className="grid grid-cols-4 border-b border-border bg-muted/40">
          <div className={`${pad} text-xs font-semibold text-muted-fg`}>
            {t("v2.cashflowManagement.compare.criteria", "Chỉ tiêu")}
          </div>
          {columns.map((slot, idx) => (
            <div
              key={slot?.id ?? `empty-${idx}`}
              className={`${pad} border-l border-border`}
            >
              {!slot ? (
                <div
                  data-testid={`compare-empty-slot-${idx}`}
                  className="text-xs text-muted-fg"
                >
                  {t(
                    "v2.cashflowManagement.compare.emptySlot",
                    "Chưa chọn phiếu",
                  )}
                </div>
              ) : slot.loading ? (
                <div
                  data-testid={`compare-loading-slot-${idx}`}
                  className="text-xs text-muted-fg"
                >
                  {t("v2.cashflowManagement.compare.loading", "Đang tải…")}
                </div>
              ) : slot.error || !slot.record ? (
                <div className="text-xs text-destructive">
                  {slot.error ||
                    t(
                      "v2.cashflowManagement.compare.loadFailed",
                      "Lỗi tải dữ liệu",
                    )}
                </div>
              ) : (
                <div
                  data-testid={`compare-cashflow-column-${slot.record.id}`}
                  className="flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <V2Text
                      as="div"
                      weight="semibold"
                      truncate
                      className="text-xs"
                    >
                      {slot.record.referenceNumber || slot.record.voucherCode}
                    </V2Text>
                    <V2Badge variant="secondary" size="sm" className="mt-1">
                      {slot.record.netoffStatus ?? slot.record.status}
                    </V2Badge>
                  </div>
                  {onOpenDetail && (
                    <V2Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t(
                        "v2.cashflowManagement.compare.openDetail",
                        "Mở chi tiết",
                      )}
                      onClick={() => onOpenDetail(slot.record!.id)}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </V2Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {rows.map((row) => (
          <div
            key={row.key}
            className="grid grid-cols-4 border-b border-border/60 last:border-b-0"
          >
            <div className={`${pad} text-xs font-medium text-muted-fg`}>
              {row.label}
            </div>
            {columns.map((slot, idx) => (
              <div
                key={`${row.key}-${slot?.id ?? idx}`}
                className={`${pad} border-l border-border/60 text-xs text-foreground break-words`}
              >
                {slot?.record ? row.render(slot.record) : "—"}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
