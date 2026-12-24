import { ProcurementInvoicePicker } from "@/v2/core/procurement";
import { V2Text } from "@/v2/shared/components";

const K = "v2.garageProcurementOrders.flow";

export interface GarageOrderInvoiceLinkProps {
  /** Số hóa đơn NCC đang ghi trên đơn */
  invoiceNo: string | null;
  /** Đơn đã gắn với một hóa đơn mua vào trong hệ thống */
  linked: boolean;
  canEdit: boolean;
  /** Gắn hóa đơn (id) hoặc gỡ (null) */
  onChange: (invoiceId: string | null) => void;
  t: (key: string, fallback?: string) => string;
}

/**
 * Hóa đơn mua của đơn đã phát hành: hóa đơn thường về sau khi đã nhận hàng. Gắn xong, bút toán
 * của hóa đơn tự vào chờ duyệt và chuyển phần chi phí đã ghi lúc nhận hàng sang sổ có hóa đơn.
 */
export function GarageOrderInvoiceLink({
  invoiceNo,
  linked,
  canEdit,
  onChange,
  t,
}: GarageOrderInvoiceLinkProps) {
  return (
    <div className="mt-3 space-y-1" data-testid="order-invoice-link">
      <V2Text
        as="p"
        variant="body-sm"
        className="text-xs font-semibold text-muted-fg"
      >
        {t(`${K}.invoice`, "Hóa đơn mua")}
      </V2Text>
      <ProcurementInvoicePicker
        value={invoiceNo ?? ""}
        viewing={!canEdit}
        onSelect={({ invoiceId }) => {
          if (invoiceId) onChange(invoiceId);
        }}
        onSupplierResolved={() => undefined}
        onClear={() => onChange(null)}
      />
      <V2Text as="p" variant="body-sm" className="text-[11px] text-muted-fg">
        {linked
          ? t(
              `${K}.invoiceLinkedHint`,
              "Đã gắn hóa đơn: bút toán hóa đơn chỉ ghi thuế và chuyển phần đã nhận hàng sang sổ có hóa đơn.",
            )
          : t(
              `${K}.invoiceHint`,
              "Chọn hóa đơn mua vào để bút toán hóa đơn không ghi lại chi phí đã ghi lúc nhận hàng.",
            )}
      </V2Text>
    </div>
  );
}
