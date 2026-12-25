import * as XLSX from "xlsx";
import { format } from "date-fns";
import { stockTransactionLabel } from "./stockTransactionLabels";
import {
  isStockTransferRow,
  type StockLedgerDisplayRow,
} from "./stockLedgerCalculator";

export function exportStockLedgerToExcel(
  rows: StockLedgerDisplayRow[],
  itemInfo: {
    itemCode: string;
    itemName: string;
    costingMethod: string;
    /** Thẻ của một kho thì ghi tên kho ở đầu file */
    warehouseName?: string;
  },
  t: (key: string, fallback?: string) => string,
) {
  const wb = XLSX.utils.book_new();

  const titleRows = [
    ["THẺ KHO PHỤ TÙNG / HÀNG HÓA GARAGE"],
    [
      `Mã hàng: ${itemInfo.itemCode}`,
      `Tên hàng: ${itemInfo.itemName}`,
      `Phương pháp: ${
        itemInfo.costingMethod === "FIFO"
          ? "FIFO (Nhập trước xuất trước)"
          : "Bình quân gia quyền"
      }`,
      ...(itemInfo.warehouseName ? [`Kho: ${itemInfo.warehouseName}`] : []),
    ],
    [`Ngày xuất báo cáo: ${format(new Date(), "dd/MM/yyyy HH:mm")}`],
    [],
  ];

  const headerRows = [
    [
      "STT",
      "Ngày",
      "Nghiệp vụ",
      "Số phiếu",
      "Nhập",
      "Xuất",
      "Điều chỉnh",
      "Tồn",
      "Đơn giá",
    ],
  ];

  let totalInQty = 0;
  let totalOutQty = 0;
  let totalAdjustedQty = 0;
  let totalTransferQty = 0;
  let finalBalanceQty = 0;

  if (rows.length > 0) {
    // Row 0 is the newest (DESC), so row[0] has final balance
    finalBalanceQty = rows[0].balanceQty;
  }

  const dataRows = rows.map((r, idx) => {
    if (isStockTransferRow(r)) {
      totalTransferQty += (r.qtyIn || 0) - (r.qtyOut || 0);
    } else {
      totalInQty += r.qtyIn || 0;
      totalOutQty += r.qtyOut || 0;
    }
    totalAdjustedQty += r.qtyAdjusted || 0;

    return [
      idx + 1,
      r.createdAt
        ? format(new Date(r.createdAt), "dd/MM/yyyy HH:mm:ss")
        : r.transactionDate
          ? format(new Date(r.transactionDate), "dd/MM/yyyy")
          : "",
      r.transactionType
        ? stockTransactionLabel(t, r.transactionType, r.documentType)
        : "",
      r.documentNo || "",
      r.qtyIn > 0 ? r.qtyIn : "",
      r.qtyOut > 0 ? r.qtyOut : "",
      r.qtyAdjusted !== 0 ? r.qtyAdjusted : "",
      r.balanceQty,
      r.unitCost || "",
    ];
  });

  const footerRow = [
    "TỔNG CỘNG",
    "",
    "",
    "",
    totalInQty || 0,
    totalOutQty || 0,
    totalAdjustedQty !== 0 ? totalAdjustedQty : 0,
    finalBalanceQty,
    "",
  ];

  // Có dòng điều chuyển thì ghi thêm phần thuần để các tổng vẫn cộng ra tồn cuối
  const transferRows = rows.some(isStockTransferRow)
    ? [
        [
          t(
            "v2.inventoryMovements.ledger.totalTransfer",
            "Điều chuyển (đến trừ đi)",
          ),
          "",
          "",
          "",
          "",
          "",
          "",
          totalTransferQty,
        ],
      ]
    : [];

  const allSheetData = [
    ...titleRows,
    ...headerRows,
    ...dataRows,
    ...transferRows,
    footerRow,
  ];
  const ws = XLSX.utils.aoa_to_sheet(allSheetData);

  ws["!cols"] = [
    { wch: 6 }, // STT
    { wch: 14 }, // Ngày
    { wch: 20 }, // Nghiệp vụ
    { wch: 18 }, // Số phiếu
    { wch: 12 }, // Nhập
    { wch: 12 }, // Xuất
    { wch: 14 }, // Điều chỉnh
    { wch: 12 }, // Tồn
    { wch: 16 }, // Đơn giá
  ];

  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }, // Title
    {
      s: { r: allSheetData.length - 1, c: 0 },
      e: { r: allSheetData.length - 1, c: 3 },
    }, // TỔNG CỘNG
  ];

  XLSX.utils.book_append_sheet(wb, ws, "The_kho");
  const fileName = `The_kho_${itemInfo.itemCode}_${itemInfo.costingMethod}_${format(
    new Date(),
    "yyyyMMdd_HHmm",
  )}.xlsx`;
  XLSX.writeFile(wb, fileName);
}
