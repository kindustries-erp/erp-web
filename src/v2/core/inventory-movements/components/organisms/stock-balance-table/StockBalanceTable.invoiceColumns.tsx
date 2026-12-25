import { V2Badge, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  invoiceStockGap,
  type InvoiceStockBalanceRow,
} from "../../../domain/invoiceStock";
import type { StockBalanceRow } from "../../../domain/stockBalance";
import { buildStockBalanceColumns } from "./StockBalanceTable.columns";

type Translate = (key: string, fallback?: string) => string;
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

const numberCell = (value: number, tone = "") => (
  <V2Text
    as="span"
    variant="body-sm"
    className={`block text-right tabular-nums ${tone}`}
  >
    {num(value)}
  </V2Text>
);

/**
 * Cột danh mục xuất hóa đơn: cột tồn kho chung (bỏ Điều chỉnh, sổ này không có), đổi nhãn Tồn thành
 * Tồn hóa đơn, thêm Tồn thật và Chênh lệch ngay sau. Hai cột thêm tính sau truy vấn nên không lọc, không tổng.
 */
export const buildInvoiceStockBalanceColumns = (
  t: Translate,
  openLedger: (row: InvoiceStockBalanceRow) => void,
): V2Column<InvoiceStockBalanceRow>[] => {
  const base = buildStockBalanceColumns(
    t,
    openLedger as (row: StockBalanceRow) => void,
  ) as unknown as V2Column<InvoiceStockBalanceRow>[];
  const extra: V2Column<InvoiceStockBalanceRow>[] = [
    {
      key: "realQtyOnHand",
      label: t("v2.inventoryMovements.invoiceStock.realQtyOnHand", "Tồn thật"),
      size: 110,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (row) => numberCell(row.realQtyOnHand),
    },
    {
      key: "gap",
      label: t("v2.inventoryMovements.invoiceStock.gap", "Chênh lệch"),
      tooltip: t(
        "v2.inventoryMovements.invoiceStock.gapTooltip",
        "Tồn hóa đơn trừ tồn thật",
      ),
      size: 120,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => {
        const gap = invoiceStockGap(row);
        return numberCell(
          gap,
          gap === 0 ? "text-muted-fg" : "font-semibold text-warn-fg",
        );
      },
    },
  ];
  return base
    .filter((column) => column.key !== "qtyAdjusted")
    .map((column) =>
      column.key === "itemName"
        ? {
            ...column,
            cell: (row: InvoiceStockBalanceRow) => (
              <V2Text as="span" variant="body-sm" className="block truncate">
                {row.isInvoiceOnly && (
                  <V2Badge variant="warning" size="xs" className="mr-2">
                    {t(
                      "v2.inventoryMovements.invoiceStock.invoiceOnly",
                      "Chỉ trên hóa đơn",
                    )}
                  </V2Badge>
                )}
                {row.itemName}
              </V2Text>
            ),
          }
        : column,
    )
    .flatMap((column) =>
      column.key === "qtyOnHand"
        ? [
            {
              ...column,
              label: t(
                "v2.inventoryMovements.invoiceStock.qtyOnHand",
                "Tồn hóa đơn",
              ),
            },
            ...extra,
          ]
        : [column],
    );
};
