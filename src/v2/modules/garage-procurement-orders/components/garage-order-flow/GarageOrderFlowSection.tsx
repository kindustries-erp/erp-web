import type { ProcurementOrderDetail } from "@/v2/core/procurement";
import {
  DrawerSection,
  V2Button,
  V2ConfirmModal,
  V2Text,
} from "@/v2/shared/components";
import { formatVnd } from "./garageOrderFlow.helper";
import { useGarageOrderFlowSection } from "./GarageOrderFlowSection.hook";
import { GarageOrderInvoiceLink } from "./GarageOrderInvoiceLink";
import { GarageOrderPaymentModal } from "./GarageOrderPaymentModal";
import { GarageOrderPostingList } from "./GarageOrderPostingList";

const K = "v2.garageProcurementOrders.flow";

/**
 * Mục "Phiếu chi và bút toán" trên đơn mua Garage đã phát hành: số còn phải trả, nút
 * "Xác nhận đã nhận" (dòng dùng ngay, dịch vụ), "Lập phiếu chi" và bút toán theo từng bước.
 */
export function GarageOrderFlowSection({
  order,
}: {
  order: ProcurementOrderDetail;
}) {
  const s = useGarageOrderFlowSection(order);
  const { t } = s;
  const pay = s.payments.data;
  const money = (label: string, value: number | undefined) => (
    <div className="flex items-center justify-between gap-3">
      <V2Text as="span" variant="body-sm" className="text-xs text-muted-fg">
        {label}
      </V2Text>
      <V2Text as="span" variant="body-sm" className="text-xs tabular-nums">
        {value === undefined ? "—" : formatVnd(value)}
      </V2Text>
    </div>
  );

  return (
    <DrawerSection title={t(`${K}.title`, "Phiếu chi và bút toán")}>
      <div className="space-y-1">
        {money(t(`${K}.total`, "Tổng đơn"), pay?.totalAmount)}
        {money(t(`${K}.paid`, "Đã chi"), pay?.paidAmount)}
        {money(
          t(`${K}.waiting`, "Phiếu chi đang chờ"),
          pay ? pay.committedAmount - pay.paidAmount : undefined,
        )}
        {money(t(`${K}.remaining`, "Còn phải trả"), pay?.remainingAmount)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <V2Button
          size="sm"
          variant="outline"
          disabled={!s.canAccept}
          onClick={() => s.setAcceptOpen(true)}
        >
          {t(`${K}.accept`, "Xác nhận đã nhận")}
        </V2Button>
        <V2Button
          size="sm"
          disabled={!s.canPay}
          onClick={() => s.setPayOpen(true)}
        >
          {t(`${K}.pay`, "Lập phiếu chi")}
        </V2Button>
      </div>
      <GarageOrderInvoiceLink
        invoiceNo={order.supplierInvoiceNo}
        linked={Boolean(order.supplierInvoiceId)}
        canEdit={s.canLinkInvoice && !s.linkInvoice.isPending}
        onChange={(invoiceId) => s.linkInvoice.mutate(invoiceId)}
        t={t}
      />
      <V2Text
        as="p"
        variant="body-sm"
        className="mt-3 text-xs font-semibold text-muted-fg"
      >
        {t(`${K}.postings`, "Bút toán theo bước")}
      </V2Text>
      {s.postings.isError ? (
        <V2Text as="p" variant="body-sm" className="text-xs text-destructive">
          {t(`${K}.postingsError`, "Không tải được bút toán của đơn")}
        </V2Text>
      ) : (
        <GarageOrderPostingList rows={s.postings.data ?? []} t={t} />
      )}
      <V2ConfirmModal
        open={s.acceptOpen}
        title={t(`${K}.accept`, "Xác nhận đã nhận")}
        message={t(
          `${K}.acceptMessage`,
          "Xác nhận đã nhận đủ các dòng dùng ngay và dịch vụ còn lại? Hàng không qua kho; bút toán chi phí tự sinh và chờ kế toán duyệt.",
        )}
        isLoading={s.accept.isPending}
        onConfirm={() => s.accept.mutate()}
        onCancel={() => s.setAcceptOpen(false)}
      />
      <GarageOrderPaymentModal
        open={s.payOpen}
        remaining={s.remaining}
        isLoading={s.pay.isPending}
        onCancel={() => s.setPayOpen(false)}
        onConfirm={(payload) => s.pay.mutate(payload)}
      />
    </DrawerSection>
  );
}
