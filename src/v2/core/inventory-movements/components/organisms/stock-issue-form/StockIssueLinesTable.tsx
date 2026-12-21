import { Plus } from "lucide-react";
import {
  DrawerSection,
  V2Button,
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import {
  createStockIssueLine,
  type StockIssueFormLine,
} from "../../../domain/stockIssue";
import type { StockIssueLinesTableProps } from "./StockIssueForm.type";
import { STOCK_ISSUE_LINE_CELLS } from "./StockIssueLinesTable.cells";

type ColumnDef = Omit<V2DrawerLinesColumn, "header"> & {
  headerKey?: string;
  fallback?: string;
  /** `edit`: chỉ khi sửa; `view`: chỉ khi xem (giá vốn có sau khi ghi sổ) */
  only?: "edit" | "view";
};

const COLUMNS: ColumnDef[] = [
  { id: "index", headerKey: "v2.table.indexHeader", fallback: "#", width: 36 },
  { id: "itemCode", fallback: "Mã hàng", width: 130 },
  { id: "itemName", fallback: "Tên hàng", grow: true, minWidth: 160 },
  { id: "unit", fallback: "ĐVT", width: 70, align: "center" },
  { id: "qty", fallback: "Số lượng", width: 100, align: "right" },
  {
    id: "unitCost",
    fallback: "Đơn giá",
    width: 110,
    align: "right",
    only: "view",
  },
  {
    id: "amount",
    fallback: "Thành tiền",
    width: 120,
    align: "right",
    only: "view",
  },
  {
    id: "notes",
    headerKey: "v2.inventoryMovements.issue.lines.notes",
    fallback: "Ghi chú",
    width: 150,
    only: "edit",
  },
  { id: "remove", width: 44, align: "center", only: "edit" },
];

/** Bảng dòng hàng của phiếu xuất kho; ô mã hàng lấy từ `LineItemCodeFieldProvider` của module */
export function StockIssueLinesTable({
  lines,
  viewing,
  t,
  onChangeLines,
}: StockIssueLinesTableProps) {
  const title = t("v2.inventoryMovements.detail.lines", "Dòng hàng");
  const columns: V2DrawerLinesColumn[] = COLUMNS.filter(
    (col) => !col.only || col.only === (viewing ? "view" : "edit"),
  ).map((col) => ({
    id: col.id,
    width: col.width,
    grow: col.grow,
    minWidth: col.minWidth,
    align: col.align,
    wrap: col.id === "itemName",
    header: col.fallback
      ? t(
          col.headerKey ?? `v2.inventoryMovements.lines.${col.id}`,
          col.fallback,
        )
      : "",
  }));

  const onPatch = (index: number, patch: Partial<StockIssueFormLine>) =>
    onChangeLines(
      lines.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );
  const onRemove = (index: number) =>
    onChangeLines(lines.filter((_, i) => i !== index));

  const totalQty = lines.reduce((sum, l) => sum + (Number(l.qty) || 0), 0);
  const totalAmount = lines.reduce((sum, l) => sum + (l.amount ?? 0), 0);

  return (
    <DrawerSection
      title={title}
      count={lines.length}
      titleExtra={
        !viewing && (
          <V2Button
            variant="outline"
            size="sm"
            onClick={() => onChangeLines([...lines, createStockIssueLine()])}
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            {t("v2.inventoryMovements.issue.addLine", "Thêm dòng")}
          </V2Button>
        )
      }
    >
      <V2DrawerLinesTable<StockIssueFormLine>
        ariaLabel={title}
        columns={columns}
        rows={lines}
        getRowKey={(line) => line.clientKey}
        renderCell={(column, line, index) =>
          STOCK_ISSUE_LINE_CELLS[column.id]?.({
            line,
            index,
            viewing,
            t,
            onPatch,
            onRemove,
          }) ?? null
        }
        footerLabel={`${t("v2.inventoryMovements.detail.total", "Tổng cộng")}:`}
        footerCells={{
          qty: totalQty.toLocaleString("vi-VN"),
          ...(viewing ? { amount: totalAmount.toLocaleString("vi-VN") } : {}),
        }}
        emptyLabel={t(
          "v2.inventoryMovements.detail.noLines",
          "Phiếu chưa có dòng hàng",
        )}
      />
    </DrawerSection>
  );
}
