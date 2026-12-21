import { V2Button } from "@/v2/shared/components";
import type { GoodsReceiptFormLine } from "@/v2/core/goods-receipts";
import type { GoodsReceiptTranslate } from "./GoodsReceiptLinesTable.type";

export interface GoodsReceiptInvoiceBulkProps {
  lines: GoodsReceiptFormLine[];
  t: GoodsReceiptTranslate;
  onChangeLines: (lines: GoodsReceiptFormLine[]) => void;
}

/** Đặt Có/Không hóa đơn cho tất cả dòng; nút của giá trị mà mọi dòng đã có thì mờ đi. */
export function GoodsReceiptInvoiceBulk({
  lines,
  t,
  onChangeLines,
}: GoodsReceiptInvoiceBulkProps) {
  const apply = (hasInvoice: boolean) =>
    onChangeLines(lines.map((line) => ({ ...line, hasInvoice })));
  const allAre = (value: boolean) =>
    lines.every((line) => (line.hasInvoice !== false) === value);
  return (
    <>
      <V2Button
        variant="ghost"
        size="sm"
        disabled={allAre(true)}
        onClick={() => apply(true)}
      >
        {t("v2.goodsReceipts.lines.allInvoiceYes", "Tất cả có hóa đơn")}
      </V2Button>
      <V2Button
        variant="ghost"
        size="sm"
        disabled={allAre(false)}
        onClick={() => apply(false)}
      >
        {t("v2.goodsReceipts.lines.allInvoiceNo", "Tất cả không hóa đơn")}
      </V2Button>
    </>
  );
}
