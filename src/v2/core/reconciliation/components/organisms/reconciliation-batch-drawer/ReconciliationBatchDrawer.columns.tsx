import { V2Badge } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { changeValue } from "../../../domain/rules/reconciliationChange.rule";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import type {
  ReconciliationBatchKind,
  ReconciliationChange,
} from "../../../domain/types/reconciliation.types";

/** Cột xem lại một lần ghi: trước khi ghi → đã ghi, kèm kết quả từng dòng. */
export function buildBatchChangeColumns(
  k: ReconciliationTranslate,
  kind: ReconciliationBatchKind,
): V2Column<ReconciliationChange>[] {
  const column = (
    key: string,
    label: string,
    size: number,
    read: (row: ReconciliationChange) => string,
    rest: Partial<V2Column<ReconciliationChange>> = {},
  ): V2Column<ReconciliationChange> => ({
    key,
    label,
    size,
    accessor: read,
    cell: read,
    filter: { valueType: ColumnValueType.TEXT },
    ...rest,
  });
  const empty = k("change.empty");
  // Lô ghi: giá trị ngay trước là số hệ thống lúc ghi. Lô hoàn tác đã lưu giá trị bị gỡ ở `before`.
  const beforeSlot = kind === "REVERT" ? "before" : "current";
  const result = (row: ReconciliationChange) =>
    k(row.applied === false ? "detail.skipped" : "detail.applied");
  return [
    column("entityCode", k("change.voucher"), 170, (r) => r.entityCode, {
      mobileSlot: "title",
    }),
    column("kind", k("change.kind"), 140, (r) => k(`change.kinds.${r.kind}`)),
    column(
      "linkCode",
      k("change.target"),
      250,
      (r) => r.linkCode ?? k(`change.fields.${r.field}`),
      { mobileSlot: "subtitle" },
    ),
    column(
      "before",
      k("detail.before"),
      190,
      (r) => changeValue(r, beforeSlot, formatAmount) || empty,
    ),
    column(
      "after",
      k("detail.after"),
      150,
      (r) => changeValue(r, "after", formatAmount) || empty,
    ),
    column("applied", k("detail.result"), 140, result, {
      mobileSlot: "badge",
      cell: (row) => (
        <V2Badge
          size="xs"
          variant={row.applied === false ? "secondary" : "outline"}
        >
          {result(row)}
        </V2Badge>
      ),
    }),
  ];
}
