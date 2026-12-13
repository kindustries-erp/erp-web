import { V2Badge } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import type { ReconciliationBatch } from "../../../domain/types/reconciliation.types";

type Translate = (key: string) => string;

export function buildHistoryColumns(
  t: Translate,
): V2Column<ReconciliationBatch>[] {
  const k = (key: string) => t(`v2.reconciliation.history.${key}`);
  return [
    {
      key: "createdAt",
      label: k("time"),
      size: 160,
      mobileSlot: "title",
      cell: (row) => new Date(row.createdAt).toLocaleString("vi-VN"),
    },
    {
      key: "kind",
      label: k("kind"),
      size: 110,
      mobileSlot: "subtitle",
      cell: (row) => k(`kinds.${row.kind}`),
    },
    {
      key: "status",
      label: k("status"),
      size: 140,
      mobileSlot: "badge",
      cell: (row) => (
        <V2Badge size="xs" variant="outline">
          {k(`statuses.${row.status}`)}
        </V2Badge>
      ),
    },
    {
      key: "dateFrom",
      label: k("range"),
      size: 190,
      cell: (row) => `${row.dateFrom} → ${row.dateTo}`,
    },
    {
      key: "changeCount",
      label: k("changes"),
      size: 110,
      cell: (r) => r.changeCount,
    },
    {
      key: "actorName",
      label: k("actor"),
      size: 160,
      cell: (r) => r.actorName,
    },
    { key: "fileName", label: k("file"), size: 240, cell: (r) => r.fileName },
  ];
}
