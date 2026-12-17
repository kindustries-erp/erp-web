import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";
import type { TranslateFn } from "@/v2/shared/components/organisms/v2-document-traceability";
import {
  formatGarageMoney,
  type GarageCaseDetail,
  type GarageCaseLinkedInvoiceDetail,
  type GarageCaseSettlementDetail,
} from "../../cases";
import {
  invoiceTitle,
  joinParts,
  settlementSourceLabel,
  settlementTitle,
} from "../garage-case-financials/garageCaseDocument.helper";

const K = "v2.garageCaseHistory.";

interface HistoryEvent {
  id: string;
  at: string;
  action: string;
  details?: string;
  variant?: DrawerAuditItem["variant"];
}

function caseEvents(record: GarageCaseDetail, t: TranslateFn) {
  const summary = joinParts([
    record.caseCode,
    record.licensePlate,
    record.customerName,
  ]);
  const events: [string, string | null, HistoryEvent["variant"], string?][] = [
    ["received", record.receivedAt ?? record.issuedAt, "default", summary],
    ["started", record.startedAt, "default"],
    ["completed", record.completedAt, "success"],
    ["delivered", record.deliveredAt, "success"],
    // `updatedAt` đổi cả khi đồng bộ lẫn khi sửa trên ERP nên không gọi là lần đồng bộ.
    ["updated", record.updatedAt, "default"],
  ];
  return events.map<Partial<HistoryEvent>>(([key, at, variant, details]) => ({
    id: key,
    at: at ?? undefined,
    action: t(`${K}event.${key}`),
    details,
    variant,
  }));
}

/**
 * Mốc của phiếu dựng từ dữ liệu phiếu, hóa đơn liên kết và khoản thu chi; đây không phải nhật ký
 * thao tác. Mốc không có ngày thì bỏ. Mới nhất xếp trên.
 */
export function buildGarageCaseHistory(
  record: GarageCaseDetail,
  settlements: GarageCaseSettlementDetail[],
  invoices: GarageCaseLinkedInvoiceDetail[],
  t: TranslateFn,
): DrawerAuditItem[] {
  const events: Partial<HistoryEvent>[] = [
    ...caseEvents(record, t),
    ...invoices.map((invoice) => ({
      id: `invoice-${invoice.id}`,
      at: invoice.createdAt,
      action: t(`${K}event.invoiceLinked`),
      details: joinParts([
        invoiceTitle(invoice, t),
        invoice.totalAmount === null
          ? null
          : formatGarageMoney(invoice.totalAmount),
      ]),
    })),
    ...settlements.map((item) => ({
      id: `settlement-${item.id}`,
      at: item.transDate ?? item.createdAt,
      action: settlementTitle(item, t),
      details: joinParts([
        formatGarageMoney(item.amount),
        settlementSourceLabel(item, t),
      ]),
    })),
  ];

  return events
    .filter((event): event is HistoryEvent => Boolean(event.at))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .map(({ at, ...event }) => {
      const parts = formatDateTimeParts(at);
      return {
        ...event,
        timestamp: parts ? joinParts([parts.date, parts.time]) : at,
      };
    });
}
