import { V2Badge, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  compareDifference,
  compareValue,
} from "../../../domain/rules/reconciliationCompare.rule";
import { batchTime } from "../../../domain/rules/reconciliationHistory.rule";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import type {
  ReconciliationCompareRow,
  ReconciliationComparison,
} from "../../../domain/types/reconciliationCompare.types";

const TEXT_FILTER = { valueType: ColumnValueType.TEXT };

/** Cột bảng so sánh: sau lần cũ, sau lần mới, chênh lệch, sửa ở lần nào. */
export function buildCompareColumns(
  k: ReconciliationTranslate,
  data: Pick<ReconciliationComparison, "from" | "to" | "batches">,
): V2Column<ReconciliationCompareRow>[] {
  const times = new Map(data.batches.map((b) => [b.id, batchTime(b)]));
  const target = (row: ReconciliationCompareRow) =>
    [row.field && k(`change.fields.${row.field}`), row.linkCode]
      .filter(Boolean)
      .join(" · ");
  const value = (side: "from" | "to"): V2Column<ReconciliationCompareRow> => {
    const read = (row: ReconciliationCompareRow) =>
      compareValue(row, side, formatAmount, k("compare.linked")) ??
      k("change.empty");
    return {
      key: side,
      label: k(`compare.${side}Value`, { time: batchTime(data[side]) }),
      size: 220,
      accessor: read,
      cell: read,
      filter: TEXT_FILTER,
    };
  };
  const kind = (row: ReconciliationCompareRow) => k(`compare.tabs.${row.kind}`);
  const edits = (row: ReconciliationCompareRow) =>
    [...new Set(row.edits.map((e) => times.get(e.batchId)))].join(", ");
  return [
    {
      key: "entityCode",
      label: k("change.voucher"),
      size: 170,
      mobileSlot: "title",
      filter: TEXT_FILTER,
      cell: (row) => row.entityCode,
    },
    {
      key: "target",
      label: k("change.target"),
      size: 250,
      mobileSlot: "subtitle",
      filter: TEXT_FILTER,
      accessor: target,
      cell: target,
    },
    value("from"),
    value("to"),
    {
      key: "difference",
      label: k("compare.difference"),
      size: 150,
      align: TableColumnAlign.RIGHT,
      accessor: compareDifference,
      cell: (row) => {
        const amount = compareDifference(row);
        if (amount === null) return "";
        return `${amount > 0 ? "+" : ""}${formatAmount(amount)}`;
      },
    },
    {
      key: "kind",
      label: k("compare.kind"),
      size: 150,
      mobileSlot: "badge",
      accessor: kind,
      cell: (row) => (
        <V2Badge
          size="xs"
          variant={row.kind === "SAME" ? "secondary" : "outline"}
        >
          {kind(row)}
        </V2Badge>
      ),
    },
    {
      key: "edits",
      label: k("compare.edits"),
      size: 240,
      accessor: edits,
      cell: (row) => (
        <div className="flex flex-col">
          <V2Text as="span">{edits(row)}</V2Text>
          {row.outsideEdit && (
            <V2Text as="span" variant="caption" color="warning">
              {k("compare.outsideEdit")}
            </V2Text>
          )}
        </div>
      ),
    },
  ];
}
