import { V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { OperatingExpenseRecord } from "../../../domain/types/operatingExpense.types";

type Translate = (key: string, fallback?: string) => string;

const money = (v?: string | null) =>
  v == null || v === "" ? "—" : formatAmount(Number(v));

/** Cột Số tiền và OJ, có dòng tổng theo `summaries` của API. */
export const buildOpexAmountColumns = (
  t: Translate,
): V2Column<OperatingExpenseRecord>[] => [
  {
    key: "amount",
    ...headerFilter.amount(t("v2.operatingExpenses.fields.amount", "Số tiền")),
    size: 150,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    summary: {
      variant: "amount",
      metricTitle: t("v2.operatingExpenses.fields.amount", "Số tiền"),
    },
    cell: (row) => (
      <V2Text
        as="span"
        weight="semibold"
        className={Number(row.amount) < 0 ? "text-destructive" : undefined}
      >
        {money(row.amount)}
      </V2Text>
    ),
  },
  {
    key: "ojAmount",
    ...headerFilter.amount(
      t("v2.operatingExpenses.fields.ojAmount", "Số tiền OJ"),
    ),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    summary: {
      variant: "amount",
      metricTitle: t("v2.operatingExpenses.fields.ojAmount", "Số tiền OJ"),
    },
    cell: (row) => (
      <V2Text as="span">
        {Number(row.ojAmount) ? money(row.ojAmount) : "—"}
      </V2Text>
    ),
  },
];
