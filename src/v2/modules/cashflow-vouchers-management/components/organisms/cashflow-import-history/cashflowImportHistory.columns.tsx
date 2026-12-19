import { FileSpreadsheet } from "lucide-react";
import {
  V2Badge,
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { CashflowImportBatch } from "../../../api/dtos/cashflowImport.dto";
import { formatImportDate } from "../../../utils/cashflowImportDate";

type Translate = (key: string, options?: Record<string, unknown>) => string;
export type ImportBatchFile = CashflowImportBatch["files"][number];

const H = "v2.cashflowManagement.import.history";

const countColumn = (
  key: "createdCount" | "updatedCount" | "skippedCount",
  t: Translate,
): V2Column<CashflowImportBatch> => ({
  key,
  label: t(`${H}.columns.${key}`),
  size: key === "updatedCount" ? 105 : 80,
  align: TableColumnAlign.RIGHT,
  mobileSlot: "meta",
  cell: (b) => <V2Text className="tabular-nums">{b[key]}</V2Text>,
});

/**
 * Cột bảng lịch sử import: mỗi dòng là một lần import, tệp gốc bấm để xem. Cột cuối không được có nút bấm, vì menu dòng
 * hiện đè lên đó khi rê chuột.
 */
export const buildCashflowImportHistoryColumns = (
  t: Translate,
  onOpenFile: (batch: CashflowImportBatch, file: ImportBatchFile) => void,
): V2Column<CashflowImportBatch>[] => [
  {
    key: "createdAt",
    label: t(`${H}.columns.createdAt`),
    size: 110,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "title",
    cell: (b) => (
      <V2TableDateCell date={b.createdAt} timeZone="Asia/Ho_Chi_Minh" />
    ),
  },
  {
    key: "status",
    label: t(`${H}.columns.status`),
    size: 150,
    mobileSlot: "badge",
    cell: (b) =>
      b.rolledBackAt ? (
        <span className="flex min-w-0 flex-col items-start">
          <V2Badge variant="secondary" size="sm">
            {t(`${H}.rolledBack`)}
          </V2Badge>
          <V2Text
            variant="caption"
            truncate
            className="max-w-full text-muted-foreground"
          >
            {formatImportDate(b.rolledBackAt, true)}
            {b.rolledBackByName && ` · ${b.rolledBackByName}`}
          </V2Text>
        </span>
      ) : (
        <V2Badge variant="success" size="sm">
          {t(`${H}.active`)}
        </V2Badge>
      ),
  },
  {
    key: "files",
    label: t(`${H}.columns.files`),
    size: 160,
    mobileSlot: "meta",
    cell: (b) =>
      b.files.length ? (
        <span className="flex min-w-0 flex-col items-start">
          {b.files.map((file) => (
            <span
              key={file.id}
              className="flex w-full min-w-0 items-center gap-1"
            >
              <FileSpreadsheet
                aria-hidden
                className="h-3.5 w-3.5 shrink-0 text-primary"
              />
              <V2TableText
                text={file.fileName}
                onTextClick={() => onOpenFile(b, file)}
              />
            </span>
          ))}
        </span>
      ) : (
        <V2Text variant="caption" className="text-muted-foreground">
          {t(`${H}.noFile`)}
        </V2Text>
      ),
  },
  {
    key: "range",
    label: t(`${H}.columns.range`),
    size: 170,
    mobileSlot: "subtitle",
    cell: (b) => {
      const from = formatImportDate(b.dateFrom);
      const to = formatImportDate(b.dateTo);
      return from === to ? from : `${from} – ${to}`;
    },
  },
  countColumn("createdCount", t),
  countColumn("updatedCount", t),
  countColumn("skippedCount", t),
  {
    key: "createdByName",
    label: t(`${H}.columns.createdByName`),
    size: 130,
    mobileSlot: "meta",
    cell: (b) => (
      <V2Text truncate>{b.createdByName ?? t(`${H}.unknownUser`)}</V2Text>
    ),
  },
];
