import { V2Text } from "@/v2/shared/components";
import { compareReceiptWithOrder } from "@/v2/core/goods-receipts";
import type { FormSectionsProps } from "./GoodsReceiptFormSections.type";

const money = (value: number) => Math.round(value).toLocaleString("vi-VN");

/** Dòng so tiền phiếu với đơn mua, chỉ hiện khi hai số khác nhau (hàng về nhiều đợt) */
export function GoodsReceiptOrderCompare({
  form,
  t,
}: Pick<FormSectionsProps, "form" | "t">) {
  const amounts = compareReceiptWithOrder(form);
  if (!amounts) return null;
  const parts = [
    [t("v2.goodsReceipts.compare.order", "Đơn mua"), amounts.ordered],
    ...(amounts.receivedElsewhere > 0
      ? [
          [
            t("v2.goodsReceipts.compare.elsewhere", "Đã nhận ở phiếu khác"),
            amounts.receivedElsewhere,
          ],
        ]
      : []),
    [t("v2.goodsReceipts.compare.receipt", "Phiếu này"), amounts.receipt],
  ] as Array<[string, number]>;
  const over = amounts.remaining < 0;
  return (
    <div
      data-testid="receipt-order-compare"
      className="mt-3 flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-surface-muted/60 px-3 py-2"
    >
      {parts.map(([label, value]) => (
        <V2Text key={label} variant="body-sm" className="tabular-nums">
          {label}: {money(value)}
        </V2Text>
      ))}
      <V2Text
        variant="body-sm"
        weight="semibold"
        color={over ? "destructive" : undefined}
        className="tabular-nums"
      >
        {over
          ? t("v2.goodsReceipts.compare.over", "Cao hơn đơn mua")
          : t("v2.goodsReceipts.compare.remaining", "Còn chưa nhận")}
        : {money(Math.abs(amounts.remaining))}
      </V2Text>
    </div>
  );
}
