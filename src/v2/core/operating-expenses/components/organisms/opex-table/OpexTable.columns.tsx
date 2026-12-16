import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import {
  OPEX_CATEGORY_PRESETS,
  OPEX_COST_GROUPS,
} from "../../../domain/rules/costGroup.rule";
import { formatOpexPeriod } from "../../../domain/rules/opexPeriod.rule";
import {
  OpexSource,
  type OperatingExpenseRecord,
} from "../../../domain/types/operatingExpense.types";
import { CostGroupBadge } from "../../molecules/cost-group-badge";
import { buildOpexAmountColumns } from "./OpexTable.columns.amounts";

type Translate = (key: string, fallback?: string) => string;
type Option = { value: string; label: string };

export interface OpexColumnOptions {
  openDetail: (id: string) => void;
  branchOptions: Option[];
}

const k = (key: string) => `v2.operatingExpenses.${key}`;

const until = (row: OperatingExpenseRecord) =>
  row.recurrenceType && row.recurrenceUntilYear && row.recurrenceUntilMonth
    ? formatOpexPeriod({
        year: row.recurrenceUntilYear,
        month: row.recurrenceUntilMonth,
      })
    : "—";

/** Cột bảng chi phí. STT do bảng tự render (`__index`). Khóa cột trùng khóa API. */
export const buildOpexColumns = (
  t: Translate,
  { openDetail, branchOptions }: OpexColumnOptions,
): V2Column<OperatingExpenseRecord>[] => {
  const opt = (prefix: string, keys: readonly string[]): Option[] =>
    keys.map((v) => ({ value: v, label: t(k(`${prefix}.${v}`), v) }));
  const categoryKeys = Object.values(OPEX_CATEGORY_PRESETS).flat();

  return [
    {
      key: "periodStart",
      ...headerFilter.date(t(k("fields.period"), "Kỳ")),
      size: 110,
      mobileSlot: "subtitle",
      cell: (row) => <V2Text as="span">{row.period}</V2Text>,
    },
    {
      key: "costGroup",
      ...headerFilter.select(
        t(k("fields.costGroup"), "Nhóm"),
        opt("costGroups", OPEX_COST_GROUPS),
      ),
      size: 150,
      mobileSlot: "badge",
      cell: (row) => <CostGroupBadge group={row.costGroup} />,
    },
    {
      key: "categoryKey",
      ...headerFilter.select(
        t(k("fields.categoryKey"), "Loại"),
        opt("categories", categoryKeys),
      ),
      size: 190,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" truncate>
          {t(k(`categories.${row.categoryKey}`), row.categoryKey)}
        </V2Text>
      ),
    },
    {
      key: "categoryName",
      ...headerFilter(t(k("fields.categoryName"), "Nội dung"), {
        showBlankOption: true,
      }),
      size: 240,
      mobileSlot: "title",
      cell: (row) => {
        const categoryName = row.categoryName?.trim() ?? "";
        return (
          <V2TableText
            text={categoryName}
            enableCopy={Boolean(categoryName)}
            onTextClick={() => openDetail(row.id)}
            onDetailClick={() => openDetail(row.id)}
          />
        );
      },
    },
    {
      key: "recurrenceType",
      ...headerFilter.select(t(k("fields.recurrenceType"), "Lặp"), [
        { value: "monthly", label: t(k("recurrence.monthly"), "Hằng tháng") },
      ]),
      size: 110,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span">
          {row.recurrenceType ? t(k("recurrence.monthly")) : "—"}
        </V2Text>
      ),
    },
    {
      key: "recurrenceUntil",
      label: t(k("fields.recurrenceUntil"), "Lặp đến"),
      size: 110,
      mobileSlot: "hidden",
      cell: (row) => <V2Text as="span">{until(row)}</V2Text>,
    },
    ...buildOpexAmountColumns(t),
    {
      key: "branchIds",
      label: t(k("fields.branches"), "Chi nhánh"),
      size: 150,
      mobileSlot: "hidden",
      filter: {
        valueType: ColumnValueType.STATUS,
        filterOptions: branchOptions,
        showBlankOption: true,
      },
      cell: (row) => (
        <V2Text as="span" truncate>
          {row.branches?.map((b) => b.code || b.name).join(", ") || "—"}
        </V2Text>
      ),
    },
    {
      key: "source",
      ...headerFilter.select(
        t(k("fields.source"), "Nguồn"),
        opt("source", Object.values(OpexSource)),
      ),
      size: 110,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span">{t(k(`source.${row.source}`), row.source)}</V2Text>
      ),
    },
    {
      key: "note",
      ...headerFilter(t(k("fields.note"), "Ghi chú"), {
        showBlankOption: true,
      }),
      size: 200,
      mobileSlot: "hidden",
      cell: (row) => <V2TableText text={row.note ?? ""} />,
    },
  ];
};
