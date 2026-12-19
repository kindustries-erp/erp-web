import type { InvoiceRow } from "@/v2/core/invoices";
import type { JournalEntry } from "@/v2/core/journal-entries";
import type { DrawerAuditItem } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import type { InvoiceAuditEntryDto } from "../../api/dtos/invoiceDrawer.dto";

type Translate = (key: string, fallback?: string) => string;

const K = "v2.invoices.history";
/** Cập nhật ngay lúc tạo không phải là một mốc riêng. */
const SAME_MOMENT_MS = 5_000;

const at = (value: string) => new Date(value).getTime();

const formatAt = (value: string): string => {
  const parts = formatDateTimeParts(value);
  if (!parts) return value;
  return parts.time ? `${parts.date} ${parts.time}` : parts.date;
};

interface HistoryInput {
  invoice: Pick<InvoiceRow, "createdAt" | "updatedAt">;
  entries: InvoiceAuditEntryDto[];
  /** Chỉ lấy mốc duyệt hạch toán */
  journal?: Pick<JournalEntry, "approvedAt" | "entryNo"> | null;
}

/**
 * Lịch sử hóa đơn, mới nhất trước: thao tác trong nhật ký cộng các mốc suy từ dữ liệu.
 * Mốc tạo/cập nhật chỉ thêm khi nhật ký chưa có thao tác tương ứng.
 */
export function buildInvoiceHistory(
  { invoice, entries, journal }: HistoryInput,
  t: Translate,
): DrawerAuditItem[] {
  const rows: { at: number; item: DrawerAuditItem }[] = [];
  const add = (time: string, item: Omit<DrawerAuditItem, "timestamp">) =>
    rows.push({ at: at(time), item: { ...item, timestamp: formatAt(time) } });

  entries.forEach((entry) =>
    add(entry.createdAt, {
      id: entry.id,
      action: t(`${K}.actions.${entry.actionType}`, entry.actionType),
      actor: entry.actorEmail ?? undefined,
      details: entry.message ?? undefined,
      variant: entry.status === "SUCCESS" ? "default" : "danger",
    }),
  );

  if (journal?.approvedAt) {
    add(journal.approvedAt, {
      id: "posted",
      action: t(`${K}.posted`, "Duyệt hạch toán"),
      details: journal.entryNo ?? undefined,
      variant: "success",
    });
  }

  const { createdAt, updatedAt } = invoice;
  const lastLogged = Math.max(0, ...entries.map((e) => at(e.createdAt)));
  if (
    updatedAt &&
    at(updatedAt) > lastLogged + SAME_MOMENT_MS &&
    (!createdAt || at(updatedAt) > at(createdAt) + SAME_MOMENT_MS)
  ) {
    add(updatedAt, {
      id: "updated",
      action: t(`${K}.updated`, "Cập nhật gần nhất"),
    });
  }
  if (
    createdAt &&
    !entries.some((entry) => entry.actionType === "INVOICE_CREATE")
  ) {
    add(createdAt, {
      id: "created",
      action: t(`${K}.created`, "Tạo hóa đơn"),
      variant: "success",
    });
  }

  return rows.sort((a, b) => b.at - a.at).map((row) => row.item);
}
