import { V2Badge } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import type { ReconciliationBatch } from "../../../domain/types/reconciliation.types";
import {
  historyChangeText,
  historyStatusKey,
} from "../../../domain/rules/reconciliationHistory.rule";

export function buildHistoryColumns(
  text: ReconciliationTranslate,
  /** Module có cả hai cách đối soát mới cần cột Nguồn. */
  withSource = false,
): V2Column<ReconciliationBatch>[] {
  const k = (key: string) => text(`history.${key}`);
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
      cell: (row) =>
        k(
          `kinds.${row.channel === "WEB" && row.kind === "UPLOAD" ? "WEB" : row.kind}`,
        ),
    },
    ...(withSource
      ? [
          {
            key: "channel",
            label: k("source"),
            size: 90,
            cell: (row: ReconciliationBatch) =>
              k(`sources.${row.channel ?? "FILE"}`),
          },
        ]
      : []),
    {
      key: "status",
      label: k("status"),
      tooltip: k("statusHint"),
      size: 140,
      mobileSlot: "badge",
      cell: (row) => (
        <V2Badge size="xs" variant="outline">
          {k(`statusLabels.${historyStatusKey(row)}`)}
        </V2Badge>
      ),
    },
    {
      key: "dateFrom",
      label: k("range"),
      size: 190,
      cell: (row) =>
        row.dateFrom || row.dateTo
          ? `${row.dateFrom ?? ""} → ${row.dateTo ?? ""}`
          : "—",
    },
    {
      key: "changeCount",
      label: k("changes"),
      size: 110,
      cell: (r) => historyChangeText(r),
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
