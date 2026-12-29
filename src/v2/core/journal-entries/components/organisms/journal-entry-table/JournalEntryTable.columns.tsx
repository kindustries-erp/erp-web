import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  formatJournalDate,
  JOURNAL_BOOKS,
  journalBookLabel,
  JOURNAL_ORIGINS,
  JOURNAL_SOURCE_TYPES,
  JOURNAL_STATUSES,
  type JournalEntry,
} from "../../../domain/journalEntry";
import { JournalStatusBadge } from "./JournalStatusBadge";

type Translate = (key: string, fallback?: string) => string;

const plain = (text: string | null) => (
  <V2Text as="span" className="block truncate">
    {text || "—"}
  </V2Text>
);

export const buildJournalEntryColumns = (
  t: Translate,
  openDetail: (id: string) => void,
): V2Column<JournalEntry>[] => {
  const options = (group: string, values: readonly string[]) =>
    values.map((value) => ({
      value,
      label: t(`v2.journalEntries.${group}.${value}`, value),
    }));
  const base = (key: string, fallback: string, size: number) => ({
    key,
    label: t(`v2.journalEntries.columns.${key}`, fallback),
    size,
    enableResizing: true,
  });
  const text = { valueType: ColumnValueType.TEXT, showBlankOption: true };
  const select = (group: string, values: readonly string[]) => ({
    valueType: ColumnValueType.SELECT,
    filterOptions: options(group, values),
  });

  return [
    {
      ...base("entryNo", "Số chứng từ", 180),
      mobileSlot: "title",
      filter: text,
      cell: (row) => (
        <V2TableText
          text={
            row.entryNo ??
            t("v2.journalEntries.noEntryNo", "Chưa cấp số (chờ duyệt)")
          }
          onDetailClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      ...base("entryDate", "Ngày hạch toán", 130),
      mobileSlot: "subtitle",
      filter: { valueType: ColumnValueType.DATE },
      cell: (row) => plain(formatJournalDate(row.entryDate)),
    },
    {
      ...base("status", "Trạng thái", 130),
      mobileSlot: "meta",
      align: TableColumnAlign.CENTER,
      filter: {
        valueType: ColumnValueType.STATUS,
        filterOptions: options("statuses", JOURNAL_STATUSES),
      },
      cell: (row) => <JournalStatusBadge status={row.status} t={t} />,
    },
    {
      ...base("invoiceFlag", "Sổ", 130),
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: JOURNAL_BOOKS.map((value) => ({
          value,
          label: journalBookLabel(t, Number(value)),
        })),
      },
      cell: (row) => plain(journalBookLabel(t, row.invoiceFlag)),
    },
    {
      ...base("description", "Diễn giải", 320),
      mobileSlot: "meta",
      filter: text,
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-1.5">
          {plain(row.description)}
          {row.warnings.length > 0 && (
            <V2Badge variant="warning" size="sm">
              {t("v2.journalEntries.needsReview", "Cần kiểm tra")}
            </V2Badge>
          )}
          {row.isStale && (
            <V2Badge variant="destructive" size="sm">
              {t("v2.journalEntries.stale", "Lệch nguồn")}
            </V2Badge>
          )}
        </div>
      ),
    },
    {
      ...base("subjectName", "Đối tượng", 220),
      mobileSlot: "meta",
      filter: text,
      cell: (row) => plain(row.subjectName),
    },
    {
      ...base("reference", "Tham chiếu", 160),
      mobileSlot: "hidden",
      filter: text,
      cell: (row) => plain(row.reference),
    },
    {
      ...base("totalAmount", "Số tiền", 150),
      mobileSlot: "meta",
      align: TableColumnAlign.RIGHT,
      filter: { valueType: ColumnValueType.NUMBER },
      summary: { variant: "amount" },
      cell: (row) => plain(formatNumber(row.totalAmount)),
    },
    {
      ...base("sourceType", "Nguồn", 120),
      mobileSlot: "meta",
      filter: select("sources", JOURNAL_SOURCE_TYPES),
      cell: (row) =>
        plain(t(`v2.journalEntries.sources.${row.sourceType}`, row.sourceType)),
    },
    {
      ...base("origin", "Cách tạo", 120),
      mobileSlot: "hidden",
      defaultHidden: true,
      filter: select("origins", JOURNAL_ORIGINS),
      cell: (row) =>
        plain(t(`v2.journalEntries.origins.${row.origin}`, row.origin)),
    },
  ];
};
