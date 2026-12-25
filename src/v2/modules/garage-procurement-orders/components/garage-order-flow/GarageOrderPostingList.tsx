import { V2Badge, V2Text } from "@/v2/shared/components";
import type { GarageOrderPosting } from "../../api/garageOrderFlowApi";
import { formatVnd } from "./garageOrderFlow.helper";

const K = "v2.garageProcurementOrders.flow";

const STEP_FALLBACK: Record<GarageOrderPosting["step"], string> = {
  RECEIPT: "Nhập kho",
  ACCEPTANCE: "Nhận hàng dùng ngay",
  INVOICE: "Hóa đơn mua",
  PAYMENT: "Chi tiền",
};

const STATUS_FALLBACK: Record<string, string> = {
  PENDING: "Chờ duyệt",
  POSTED: "Đã ghi sổ",
  REJECTED: "Từ chối",
};

export interface GarageOrderPostingListProps {
  rows: GarageOrderPosting[];
  t: (key: string, fallback?: string) => string;
}

/**
 * Bút toán theo từng bước của đơn mua. Đề nghị mua và đơn mua không sinh bút toán;
 * nhập kho, nhận hàng dùng ngay, hóa đơn mua và chi tiền thì mỗi chứng từ có tối đa hai bút toán
 * (sổ có hóa đơn, sổ không hóa đơn) chờ kế toán duyệt.
 */
export function GarageOrderPostingList({
  rows,
  t,
}: GarageOrderPostingListProps) {
  return (
    <ul className="divide-y divide-border/60" data-testid="order-postings">
      <li className="flex items-center justify-between gap-3 py-2">
        <V2Text as="span" variant="body-sm" className="text-xs">
          {t(`${K}.steps.ORDER`, "Đề nghị mua, đơn mua")}
        </V2Text>
        <V2Text as="span" variant="body-sm" className="text-xs text-muted-fg">
          {t(`${K}.noEntry`, "Chưa phát sinh bút toán")}
        </V2Text>
      </li>
      {rows.map((row) => (
        <li
          key={`${row.step}-${row.documentId}`}
          className="flex items-center justify-between gap-3 py-2"
        >
          <div className="min-w-0">
            <V2Text as="p" variant="body-sm" className="text-xs font-medium">
              {t(`${K}.steps.${row.step}`, STEP_FALLBACK[row.step])}
              {row.documentNo ? ` · ${row.documentNo}` : ""}
            </V2Text>
            <V2Text
              as="p"
              variant="body-sm"
              className="text-[11px] tabular-nums text-muted-fg"
            >
              {[row.documentDate?.slice(0, 10), formatVnd(row.amount)]
                .filter(Boolean)
                .join(" · ")}
            </V2Text>
          </div>
          {row.entries.length ? (
            <ul className="flex shrink-0 flex-col items-end gap-1">
              {row.entries.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2">
                  <V2Text as="span" className="font-mono text-xs">
                    {entry.entryNo ?? "—"}
                  </V2Text>
                  {row.entries.length > 1 && (
                    <V2Text as="span" className="text-[11px] text-muted-fg">
                      {entry.invoiceFlag === 1
                        ? t(`${K}.withInvoice`, "Có hóa đơn")
                        : t(`${K}.noInvoice`, "Không hóa đơn")}
                    </V2Text>
                  )}
                  <V2Badge variant="outline">
                    {t(
                      `v2.journalEntries.statuses.${entry.status}`,
                      STATUS_FALLBACK[entry.status] ?? entry.status,
                    )}
                  </V2Badge>
                </li>
              ))}
            </ul>
          ) : (
            <V2Text
              as="span"
              variant="body-sm"
              className="shrink-0 text-xs text-muted-fg"
            >
              {t(`${K}.noEntry`, "Chưa phát sinh bút toán")}
            </V2Text>
          )}
        </li>
      ))}
    </ul>
  );
}
