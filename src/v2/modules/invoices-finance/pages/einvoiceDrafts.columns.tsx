import {
  V2Badge,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import {
  EinvoiceDraftSource,
  EinvoiceDraftStatus,
  type EinvoiceDraftRow,
} from "../domain/einvoiceDraft.type";

const BADGE = {
  [EinvoiceDraftStatus.PENDING]: "warning",
  [EinvoiceDraftStatus.SENT]: "secondary",
  [EinvoiceDraftStatus.ISSUED]: "success",
  [EinvoiceDraftStatus.FAILED]: "destructive",
} as const;

/** Cột bảng Hóa đơn nháp; API chỉ tìm chung và lọc trạng thái nên cột không có bộ lọc riêng. */
export const buildEinvoiceDraftColumns = (
  tr: (key: string) => string,
): V2Column<EinvoiceDraftRow>[] => [
  {
    key: "documentCode",
    label: tr("col.document"),
    size: 180,
    mobileSlot: "title",
    cell: (row) => (
      <V2TableText
        text={row.documentCode ?? "—"}
        enableCopy
        tooltip
        className="font-mono text-xs"
      />
    ),
  },
  {
    key: "documentType",
    label: tr("col.source"),
    size: 120,
    mobileSlot: "meta",
    cell: (row) => (
      <V2Text as="span" className="text-xs">
        {row.documentType in EinvoiceDraftSource
          ? tr(`source.${row.documentType}`)
          : row.documentType}
      </V2Text>
    ),
  },
  {
    key: "buyerName",
    label: tr("col.buyer"),
    size: 260,
    mobileSlot: "subtitle",
    cell: (row) => <V2TableText text={row.summary?.buyerName ?? "—"} tooltip />,
  },
  {
    key: "buyerTaxCode",
    label: tr("col.taxCode"),
    size: 130,
    cell: (row) => (
      <V2TableText
        text={row.summary?.buyerTaxCode ?? "—"}
        className="font-mono text-xs"
      />
    ),
  },
  {
    key: "totalAmountWithTax",
    label: tr("col.amount"),
    size: 150,
    align: TableColumnAlign.RIGHT,
    cell: (row) => (
      <V2Text as="span" className="text-xs tabular-nums">
        {formatFullCurrency(row.totalAmountWithTax)}
      </V2Text>
    ),
  },
  {
    key: "status",
    label: tr("col.status"),
    size: 150,
    mobileSlot: "badge",
    cell: (row) => (
      <span title={row.errorMessage ?? undefined}>
        <V2Badge size="xs" variant={BADGE[row.status]}>
          {tr(`status.${row.status}`)}
        </V2Badge>
      </span>
    ),
  },
  {
    key: "invoiceNo",
    label: tr("col.invoiceNo"),
    size: 140,
    cell: (row) => (
      <V2TableText text={row.invoiceNo ?? "—"} className="font-mono text-xs" />
    ),
  },
  {
    key: "createdAt",
    label: tr("col.createdAt"),
    size: 130,
    align: TableColumnAlign.RIGHT,
    cell: (row) => <V2TableDateCell date={row.createdAt} />,
  },
];
