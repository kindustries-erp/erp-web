import { V2Badge, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  changeValue,
  type ReconciliationValueSlot,
} from "../../../domain/rules/reconciliationChange.rule";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import type { ReconciliationChange } from "../../../domain/types/reconciliation.types";

/** Cột bảng khác biệt: trước → hiện tại → theo file. */
export function buildChangeColumns(
  text: ReconciliationTranslate,
): V2Column<ReconciliationChange>[] {
  const k = (key: string) => text(`change.${key}`);
  const value = (
    slot: ReconciliationValueSlot,
  ): V2Column<ReconciliationChange> => ({
    key: slot,
    label: k(slot),
    size: 140,
    cell: (row) => changeValue(row, slot, formatAmount) ?? k("empty"),
  });

  return [
    {
      key: "entityCode",
      label: k("voucher"),
      size: 160,
      mobileSlot: "title",
      cell: (row) => <V2Text as="span">{row.entityCode}</V2Text>,
    },
    {
      key: "kind",
      label: k("kind"),
      size: 150,
      mobileSlot: "badge",
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1">
          <V2Badge size="xs" variant="outline">
            {k(`kinds.${row.kind}`)}
          </V2Badge>
          {row.conflict && (
            <V2Badge size="xs" variant="destructive">
              {k("conflict")}
            </V2Badge>
          )}
          {row.selectable === false && (
            <V2Badge size="xs" variant="secondary">
              {k("readOnly")}
            </V2Badge>
          )}
        </div>
      ),
    },
    {
      key: "linkCode",
      label: k("target"),
      size: 240,
      mobileSlot: "subtitle",
      cell: (row) => row.linkCode ?? k(`fields.${row.field}`),
    },
    value("before"),
    value("current"),
    value("after"),
  ];
}
