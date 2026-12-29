import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { JournalEntryLine } from "../../../domain/journalEntry";
import { buildTSides } from "../../../domain/journalTDiagram";

export interface JournalLinesTableProps {
  lines: JournalEntryLine[];
  branchNames?: Map<string, string>;
  /** Tài khoản đang chọn trên sơ đồ chữ T: tô nổi các dòng của nó */
  activeAccountId?: string | null;
  t: (key: string, fallback?: string) => string;
}

const K = "v2.journalEntries.lines";
const money = (value: number) => (value ? formatNumber(value) : "");

/** Bảng dòng định khoản ở chế độ xem */
export function JournalLinesTable({
  lines,
  branchNames,
  activeAccountId,
  t,
}: JournalLinesTableProps) {
  const totals = buildTSides(lines);
  const columns: V2DrawerLinesColumn[] = [
    { id: "index", header: "#", width: 36, align: "center" },
    {
      id: "account",
      header: t(`${K}.account`, "Tài khoản"),
      grow: true,
      minWidth: 220,
      wrap: true,
    },
    {
      id: "debit",
      header: t(`${K}.debit`, "Nợ"),
      width: 120,
      align: "right",
    },
    {
      id: "credit",
      header: t(`${K}.credit`, "Có"),
      width: 120,
      align: "right",
    },
    { id: "branch", header: t(`${K}.branch`, "Chi nhánh"), width: 110 },
    {
      id: "description",
      header: t(`${K}.description`, "Diễn giải"),
      grow: true,
      minWidth: 180,
      wrap: true,
    },
  ];
  return (
    <V2DrawerLinesTable
      ariaLabel={t(`${K}.title`, "Dòng định khoản")}
      columns={columns}
      rows={lines}
      getRowKey={(line) => line.id}
      isRowHighlighted={(line) => line.accountId === activeAccountId}
      footerLabel={t(`${K}.total`, "Tổng cộng")}
      footerOffsetCols={1}
      footerCells={{
        debit: formatNumber(totals.totalDebit),
        credit: formatNumber(totals.totalCredit),
      }}
      emptyLabel={t(`${K}.empty`, "Chưa có dòng hạch toán")}
      renderCell={(column, line, index) => {
        switch (column.id) {
          case "index":
            return index + 1;
          case "account":
            return (
              <>
                <V2Text variant="body-sm" className="mr-1.5 font-mono">
                  {line.accountCode ?? "—"}
                </V2Text>
                {line.accountName}
              </>
            );
          case "debit":
          case "credit":
            return (
              <V2Text variant="body-sm" className="tabular-nums">
                {money(line[column.id])}
              </V2Text>
            );
          case "branch":
            return (line.branchId && branchNames?.get(line.branchId)) || "—";
          default:
            return line.description;
        }
      }}
    />
  );
}
