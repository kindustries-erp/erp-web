import { useQuery } from "@tanstack/react-query";
import { DrawerSection, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GoodsReceiptFormLine } from "../../../domain/goodsReceiptLine";
import type { GoodsReceiptModuleConfig } from "../../../goodsReceipts.config.type";

const P = "v2.goodsReceipts.invoiceOffsets";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");
const day = (value: string) =>
  value ? new Intl.DateTimeFormat("vi-VN").format(new Date(value)) : "—";

export interface GoodsReceiptInvoiceOffsetsProps {
  config: Pick<GoodsReceiptModuleConfig, "invoiceOffsets" | "keys">;
  receiptId?: string | null;
  lines: GoodsReceiptFormLine[];
}

/**
 * Hóa đơn thay thế đang bù cho các dòng không hóa đơn của phiếu nhập: số hóa đơn, bên bán, mã hàng
 * và số lượng đã chuyển sang ngăn có hóa đơn. Không có dòng nào thì không hiện gì.
 */
export function GoodsReceiptInvoiceOffsets({
  config,
  receiptId,
  lines,
}: GoodsReceiptInvoiceOffsetsProps) {
  const { t } = useV2Translation();
  const { data = [] } = useQuery({
    queryKey: [...config.keys.all, "invoice-offsets", receiptId],
    queryFn: () => config.invoiceOffsets!(receiptId!),
    enabled: Boolean(config.invoiceOffsets && receiptId),
    staleTime: 10_000,
  });
  if (!data.length) return null;
  const codeOf = (lineId: string) =>
    lines.find((line) => line.id === lineId)?.itemCode ?? "";

  return (
    <DrawerSection
      title={t(`${P}.title`, "Hóa đơn bù cho phiếu nhập này")}
      collapsible={false}
      className="mt-3"
    >
      <V2Stack gap="xs" data-testid="goods-receipt-invoice-offsets">
        {data.map((row) => (
          <V2Text
            key={`${row.invoiceId}-${row.receiptLineId}`}
            variant="body-sm"
            className="text-muted-fg"
          >
            {[
              `${t(`${P}.invoice`, "Hóa đơn")} ${row.invoiceNo}`,
              day(row.invoiceDate),
              row.sellerName,
              `${codeOf(row.receiptLineId)} ${t(`${P}.qty`, "bù")} ${num(row.qty)}`.trim(),
            ]
              .filter(Boolean)
              .join(" · ")}
          </V2Text>
        ))}
      </V2Stack>
    </DrawerSection>
  );
}
