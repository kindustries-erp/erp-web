import {
  V2Badge,
  V2TableDateCell,
  V2TableSelectCheckbox,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type {
  CashflowImportPreviewRow,
  CashflowImportRowStatus,
} from "../../../api/dtos/cashflowImport.dto";
import { formatChangeValue } from "./cashflowImportPreview.helper";

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const IMPORT_STATUS_VARIANT: Record<
  CashflowImportRowStatus,
  "success" | "default" | "secondary" | "warning"
> = {
  NEW: "success",
  UPDATE: "default",
  DUPLICATE: "secondary",
  SUSPECT: "warning",
};

const K = "v2.cashflowManagement.import.preview";

const money = (value: number | null) => (
  <V2Text className="tabular-nums">{value ? formatAmount(value) : "—"}</V2Text>
);

/** Dòng phụ dưới diễn giải: trùng với phiếu nào, hoặc trường nào sẽ đổi. */
function RowNote({ row, t }: { row: CashflowImportPreviewRow; t: Translate }) {
  if (row.status === "SUSPECT") {
    return (
      <V2Text variant="caption" className="text-warning">
        {row.suspectOf
          ? t(`${K}.suspectOf`, { code: row.suspectOf.voucherCode })
          : t(`${K}.suspectOtherFile`)}
      </V2Text>
    );
  }
  if (!row.changes.length) return null;
  return (
    <V2Text variant="caption" className="text-muted-foreground">
      {row.changes
        .map(
          (c) =>
            `${t(`${K}.fields.${c.field}`)}: ${formatChangeValue(c.field, c.from)} → ${formatChangeValue(c.field, c.to)}`,
        )
        .join("; ")}
    </V2Text>
  );
}

export interface CashflowImportPreviewColumnOptions {
  t: Translate;
  included: ReadonlySet<string>;
  disabled?: boolean;
  onToggle: (key: string) => void;
  /** Nhiều tệp thì cột Dòng ghi kèm số thứ tự tệp. */
  multiFile: boolean;
}

/** Cột bảng kiểm tra trước khi import. Chỉ dòng nghi trùng có ô chọn. */
export const buildCashflowImportPreviewColumns = ({
  t,
  included,
  disabled,
  onToggle,
  multiFile,
}: CashflowImportPreviewColumnOptions): V2Column<CashflowImportPreviewRow>[] => [
  {
    key: "status",
    label: t(`${K}.columns.status`),
    size: 150,
    mobileSlot: "badge",
    cell: (r) => (
      <span className="inline-flex items-center gap-2">
        {r.status === "SUSPECT" && (
          <V2TableSelectCheckbox
            aria-label={t(`${K}.include`, { row: r.rowNumber })}
            checked={included.has(r.key)}
            disabled={disabled}
            onCheckedChange={() => onToggle(r.key)}
          />
        )}
        <V2Badge variant={IMPORT_STATUS_VARIANT[r.status]} size="sm">
          {t(`${K}.status.${r.status}`)}
        </V2Badge>
      </span>
    ),
  },
  {
    key: "rowNumber",
    label: t(`${K}.columns.row`),
    size: 80,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (r) =>
      multiFile ? `${r.fileIndex + 1}:${r.rowNumber}` : r.rowNumber,
  },
  {
    key: "transactedAt",
    label: t(`${K}.columns.date`),
    size: 110,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "subtitle",
    cell: (r) => (
      <V2TableDateCell date={r.transactedAt} timeZone="Asia/Ho_Chi_Minh" />
    ),
  },
  {
    key: "description",
    label: t(`${K}.columns.description`),
    size: 320,
    mobileSlot: "title",
    cell: (r) => (
      <span className="flex min-w-0 flex-col">
        <V2Text truncate>{r.description || "—"}</V2Text>
        <RowNote row={r} t={t} />
      </span>
    ),
  },
  {
    key: "creditAmount",
    label: t(`${K}.columns.credit`),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (r) => money(r.creditAmount),
  },
  {
    key: "debitAmount",
    label: t(`${K}.columns.debit`),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (r) => money(r.debitAmount),
  },
  {
    key: "balance",
    label: t(`${K}.columns.balance`),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (r) => money(r.balance),
  },
  {
    key: "referenceNumber",
    label: t(`${K}.columns.reference`),
    size: 180,
    mobileSlot: "meta",
    cell: (r) => <V2Text truncate>{r.referenceNumber || "—"}</V2Text>,
  },
  {
    key: "correspondentName",
    label: t(`${K}.columns.correspondent`),
    size: 200,
    mobileSlot: "hidden",
    cell: (r) => <V2Text truncate>{r.correspondentName || "—"}</V2Text>,
  },
];
