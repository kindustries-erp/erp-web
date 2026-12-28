import type { DebtExcessCaseRow, DebtExcessKind } from "@/v2/core/debts";
import { V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";

type Translate = (key: string, fallback?: string) => string;

const text = (v: string) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);
const money = (key: "totalAmount" | "paidAmount" | "excessAmount") => ({
  align: TableColumnAlign.RIGHT,
  size: 140,
  cell: (row: DebtExcessCaseRow) => (
    <V2Text as="span" weight={key === "excessAmount" ? "semibold" : undefined}>
      {formatAmount(row[key])}
    </V2Text>
  ),
});

/** Cột phiếu thu/chi vượt; tên cột phải thu/trả theo loại. API sắp theo một cột, không lọc theo cột. */
export const buildDebtExcessColumns = (
  t: Translate,
  kind: DebtExcessKind,
): V2Column<DebtExcessCaseRow>[] => {
  const f = (k: string) => t(`v2.debts.fields.${k}`);
  const d = (k: string) => t(`v2.debtsGarage.excessDrawer.${k}`);
  return [
    {
      key: "caseCode",
      label: f("caseCode"),
      size: 150,
      mobileSlot: "title",
      cell: (r) => text(r.caseCode),
    },
    {
      key: "licensePlate",
      label: f("licensePlates"),
      size: 110,
      mobileSlot: "subtitle",
      cell: (r) => text(r.licensePlate),
    },
    {
      key: "partyNames",
      label: f("partyNames"),
      size: 200,
      mobileSlot: "meta",
      cell: (r) => text(r.partyNames),
    },
    {
      key: "dueBaseDate",
      label: d("dueBaseDate"),
      size: 150,
      mobileSlot: "hidden",
      cell: (r) => <V2TableDateCell date={r.dueBaseDate} />,
    },
    {
      key: "totalAmount",
      label: d(`total.${kind}`),
      mobileSlot: "hidden",
      ...money("totalAmount"),
    },
    {
      key: "paidAmount",
      label: d(`paid.${kind}`),
      mobileSlot: "hidden",
      ...money("paidAmount"),
    },
    {
      key: "excessAmount",
      label: d("excess"),
      mobileSlot: "meta",
      ...money("excessAmount"),
    },
  ];
};
