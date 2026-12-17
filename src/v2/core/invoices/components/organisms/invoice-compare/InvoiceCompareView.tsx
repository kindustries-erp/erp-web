import { ExternalLink } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { FakeInvoice } from "../../../domain/invoice.types";

export interface InvoiceCompareSlot {
  id: string;
  record?: FakeInvoice;
  loading?: boolean;
  error?: string | null;
}

export interface InvoiceCompareViewProps {
  slots: InvoiceCompareSlot[];
  onOpenDetail?: (id: string) => void;
  compact?: boolean;
}

const TOTAL_SLOTS = 3;

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value) ? `${formatAmount(value)} ₫` : "—";

const formatDate = (iso: string | null | undefined) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—";

/** Bảng 4 cột so sánh tối đa 3 hóa đơn điện tử. */
export function InvoiceCompareView({
  slots,
  onOpenDetail,
  compact = false,
}: InvoiceCompareViewProps) {
  const { t } = useV2Translation();
  const columns = Array.from({ length: TOTAL_SLOTS }, (_, i) => slots[i]);
  const pad = compact ? "px-2.5 py-1.5" : "px-3 py-2";

  const rows: Array<{
    key: string;
    label: string;
    render: (r: FakeInvoice) => React.ReactNode;
  }> = [
    {
      key: "direction",
      label: t("v2.invoices.compare.direction", "Loại hóa đơn"),
      render: (r) =>
        r.direction === "OUT"
          ? t("v2.invoices.tabs.out", "Bán ra")
          : t("v2.invoices.tabs.in", "Mua vào"),
    },
    {
      key: "serialNo",
      label: t("v2.invoices.columns.serialNo", "Ký hiệu"),
      render: (r) => r.serialNo || "—",
    },
    {
      key: "invoiceDate",
      label: t("v2.invoices.fields.date", "Ngày HĐ"),
      render: (r) => formatDate(r.invoiceDate) || "—",
    },
    {
      key: "partner",
      label: t("v2.invoices.fields.partner", "Đối tượng"),
      render: (r) => r.partner || "—",
    },
    {
      key: "taxCode",
      label: t("v2.invoices.fields.taxCode", "MST"),
      render: (r) => r.taxCode || "—",
    },
    {
      key: "posting",
      label: t("v2.invoices.columns.posting", "Hạch toán"),
      render: (r) => r.posting || "—",
    },
    {
      key: "preVat",
      label: t("v2.invoices.columns.preVat", "Tiền trước thuế"),
      render: (r) => (
        <span className="tabular-nums">{formatMoney(r.preVat)}</span>
      ),
    },
    {
      key: "vat",
      label: t("v2.invoices.columns.vat", "Thuế VAT"),
      render: (r) => <span className="tabular-nums">{formatMoney(r.vat)}</span>,
    },
    {
      key: "total",
      label: t("v2.invoices.fields.total", "Tổng cộng"),
      render: (r) => (
        <span className="font-semibold tabular-nums">
          {formatMoney(r.total)}
        </span>
      ),
    },
    {
      key: "paid",
      label: t("v2.invoices.columns.paid", "Đã thanh toán"),
      render: (r) => (
        <span className="tabular-nums">{formatMoney(r.paid)}</span>
      ),
    },
    {
      key: "remaining",
      label: t("v2.invoices.compare.remaining", "Còn lại"),
      render: (r) => (
        <span className="tabular-nums">
          {formatMoney(Math.max(0, (r.total ?? 0) - (r.paid ?? 0)))}
        </span>
      ),
    },
    {
      key: "note",
      label: t("v2.invoices.columns.note", "Ghi chú"),
      render: (r) => r.note || r.notes || "—",
    },
  ];

  return (
    <div
      data-testid="invoice-compare-grid"
      className="overflow-x-auto rounded-lg border border-border bg-card"
    >
      <div className="min-w-[680px]">
        <div className="grid grid-cols-4 border-b border-border bg-muted/40">
          <div className={`${pad} text-xs font-semibold text-muted-fg`}>
            {t("v2.invoices.compare.criteria", "Chỉ tiêu")}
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
                  {t("v2.invoices.compare.emptySlot", "Chưa chọn hóa đơn")}
                </div>
              ) : slot.loading ? (
                <div
                  data-testid={`compare-loading-slot-${idx}`}
                  className="text-xs text-muted-fg"
                >
                  {t("v2.invoices.compare.loading", "Đang tải…")}
                </div>
              ) : slot.error || !slot.record ? (
                <div className="text-xs text-destructive">
                  {slot.error ||
                    t("v2.invoices.compare.loadFailed", "Lỗi tải hóa đơn")}
                </div>
              ) : (
                <div
                  data-testid={`compare-invoice-column-${slot.record.id}`}
                  className="flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <V2Text
                      as="div"
                      weight="semibold"
                      truncate
                      className="text-xs"
                    >
                      {[slot.record.serialNo, slot.record.invoiceNo]
                        .filter(Boolean)
                        .join("-")}
                    </V2Text>
                    <V2Badge variant="secondary" size="sm" className="mt-1">
                      {slot.record.status}
                    </V2Badge>
                  </div>
                  {onOpenDetail && (
                    <V2Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t(
                        "v2.invoices.compare.openDetail",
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
