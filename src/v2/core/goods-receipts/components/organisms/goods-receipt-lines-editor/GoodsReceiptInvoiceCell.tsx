import { V2Badge, V2Combobox } from "@/v2/shared/components";
import type { LineColumnRenderContext } from "./GoodsReceiptLinesTable.type";

const YES = "YES";
const NO = "NO";

/**
 * Hàng có hóa đơn mua hay không. "Không" là mua không hóa đơn, khác với hóa đơn chưa về
 * (vẫn chọn "Có"). Bỏ trống coi là có.
 */
export function GoodsReceiptInvoiceCell({
  line,
  index,
  viewing,
  t,
  onPatch,
}: LineColumnRenderContext) {
  const has = line.hasInvoice !== false;
  const labels = {
    [YES]: t("v2.goodsReceipts.lines.invoiceYes", "Có"),
    [NO]: t("v2.goodsReceipts.lines.invoiceNo", "Không"),
  };
  if (viewing) {
    return (
      <V2Badge variant={has ? "success" : "outline"} size="sm">
        {labels[has ? YES : NO]}
      </V2Badge>
    );
  }
  return (
    <V2Combobox
      aria-label={`${t("v2.goodsReceipts.lines.hasInvoice", "Hóa đơn")} ${index + 1}`}
      options={[YES, NO].map((value) => ({
        value,
        label: labels[value as typeof YES | typeof NO],
      }))}
      value={has ? YES : NO}
      onValueChange={(next) => onPatch(index, { hasInvoice: next !== NO })}
      searchable={false}
    />
  );
}
