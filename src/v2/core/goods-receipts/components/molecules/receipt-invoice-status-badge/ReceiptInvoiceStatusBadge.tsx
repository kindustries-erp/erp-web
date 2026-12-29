import { V2Badge } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceiptInvoiceStatus } from "../../../domain/receiptInvoice";
import "../../../receiptInvoices.locale";

const VARIANT = {
  PENDING: "warning",
  INVOICED: "success",
  NO_INVOICE: "outline",
} as const;
const FALLBACK: Record<ReceiptInvoiceStatus, string> = {
  PENDING: "Chờ hóa đơn",
  INVOICED: "Đã có hóa đơn",
  NO_INVOICE: "Không có hóa đơn",
};

/** Nhãn trạng thái hóa đơn của phiếu nhập hoặc của một dòng */
export function ReceiptInvoiceStatusBadge({
  status,
  size,
}: {
  status: ReceiptInvoiceStatus;
  size?: "sm";
}) {
  const { t } = useV2Translation();
  return (
    <V2Badge
      variant={VARIANT[status]}
      size={size}
      className="whitespace-nowrap"
    >
      {t(`v2.receiptInvoices.status.${status}`, FALLBACK[status])}
    </V2Badge>
  );
}
