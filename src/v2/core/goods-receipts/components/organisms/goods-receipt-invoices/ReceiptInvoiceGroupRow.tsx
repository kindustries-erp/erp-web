import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatReceiptDay } from "../../../domain/receiptInvoice";
import type { ReceiptInvoiceGroup } from "../../../domain/receiptInvoiceDocument";

const P = "v2.receiptInvoices";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

export interface ReceiptInvoiceGroupRowProps {
  group: ReceiptInvoiceGroup;
  /** Tổng số món của phiếu */
  lineCount: number;
  onRemove?: () => void;
}

/** Một hóa đơn trên phiếu nhập, kèm các món đã khớp và nút gỡ cả hóa đơn */
export function ReceiptInvoiceGroupRow({
  group,
  lineCount,
  onRemove,
}: ReceiptInvoiceGroupRowProps) {
  const { t } = useV2Translation();
  return (
    <div className="flex items-start justify-between gap-2 border-b border-border pb-2 last:border-b-0 last:pb-0">
      <div className="min-w-0">
        <V2Text variant="body-sm" className="font-medium">
          {[
            `${t(`${P}.invoice`, "Hóa đơn")} ${group.invoiceNo}`,
            formatReceiptDay(group.invoiceDate),
            group.sellerName,
            `${num(group.items.length)}/${num(lineCount)} ${t(`${P}.document.items`, "món")}`,
            num(group.amount),
            group.auto
              ? t(`${P}.auto`, "tự khớp")
              : t(`${P}.manual`, "kế toán chọn"),
          ]
            .filter(Boolean)
            .join(" · ")}
        </V2Text>
        <V2Text variant="body-sm" className="text-muted-fg">
          {group.items
            .map((item) =>
              `${item.name} (${num(item.qty)} ${item.unit}`.trim().concat(")"),
            )
            .join(", ")}
        </V2Text>
      </div>
      {onRemove && (
        <V2Button
          variant="ghost"
          size="sm"
          aria-label={`${t(`${P}.actions.remove`, "Gỡ")} ${group.invoiceNo}`}
          onClick={onRemove}
        >
          {t(`${P}.actions.remove`, "Gỡ")}
        </V2Button>
      )}
    </div>
  );
}
