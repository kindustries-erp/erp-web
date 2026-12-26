import {
  ProcurementInvoicePicker,
  ProcurementReasonModal,
} from "@/v2/core/procurement";
import {
  DrawerSection,
  formatIsoDateForDisplay,
  V2Badge,
  V2Button,
  V2Text,
} from "@/v2/shared/components";
import { toV2BusinessDay } from "@/v2/shared/utils/v2TimezoneHelper";
import { navigateV2Url, readV2SearchParams } from "@/v2/shared/utils/v2Url";
import type { OrderErpDetail } from "../../api/orderReceiptApi";
import { activeAcceptances, lockedInvoiceStatus } from "./orderReceipt.helper";
import { useOrderReceiptSection } from "./OrderReceiptSection.hook";
import { OrderReceiveModal } from "./OrderReceiveModal";

const K = "v2.procurementOrdersErp.receipt";
const money = (value: number | null) =>
  (value ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

/** Mở thẻ bên trang tài sản, giữ chi nhánh đang khóa của trang. */
const openAsset = (id: string) => {
  const branch = readV2SearchParams().get("branch");
  const query = new URLSearchParams({ open: id, ...(branch && { branch }) });
  navigateV2Url(`/fixed-assets-finance?${query}`);
};

/** Đơn đã phát hành: xác nhận đã nhận, gắn hóa đơn, xem các lần nhận và thẻ tài sản sinh ra. */
export function OrderReceiptSection({ order }: { order: OrderErpDetail }) {
  const s = useOrderReceiptSection(order);
  const { t } = s;
  const received = activeAcceptances(order);
  const locked = lockedInvoiceStatus(order);
  const nameOf = (lineId: string) =>
    order.lines.find((l) => l.id === lineId)?.itemName ?? "";
  // Đơn đã nhận theo diện không hóa đơn thì API không cho gắn hóa đơn
  const canLink = s.canUpdate && !s.invoice.isPending && locked !== "NONE";

  return (
    <DrawerSection title={t(`${K}.title`, "Nhận hàng và hóa đơn")}>
      {s.canReceive && (
        <V2Button size="sm" onClick={() => s.setReceiveOpen(true)}>
          {t(`${K}.accept`, "Xác nhận đã nhận")}
        </V2Button>
      )}
      {received.length > 0 && (
        <ul className="mt-2 divide-y divide-border/60">
          {received.map((a) => (
            <li key={a.id} className="flex items-start gap-2 py-2">
              <div className="min-w-0 flex-1">
                <V2Text as="p" variant="body-sm" className="font-medium">
                  {nameOf(a.orderLineId)} × {a.qty}
                </V2Text>
                <V2Text as="p" variant="helper" color="muted">
                  {formatIsoDateForDisplay(toV2BusinessDay(a.acceptedAt))}
                  {a.amount !== null && ` · ${money(a.amount)}`}
                </V2Text>
              </div>
              {s.canUpdate && (
                <V2Button
                  size="sm"
                  variant="ghost"
                  onClick={() => s.setVoidId(a.id)}
                >
                  {t(`${K}.void`, "Hủy nhận")}
                </V2Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 space-y-1" data-testid="order-invoice-link">
        <V2Text as="p" variant="label">
          {t(`${K}.invoice`, "Hóa đơn mua")}
        </V2Text>
        {locked === "NONE" ? (
          <V2Text as="p" variant="body-sm">
            {t(`${K}.invoiceStatus.NONE`, "Không có hóa đơn")}
          </V2Text>
        ) : (
          <ProcurementInvoicePicker
            value={order.supplierInvoiceNo ?? ""}
            viewing={!canLink}
            onSelect={({ invoiceId }) =>
              invoiceId && s.invoice.mutate(invoiceId)
            }
            onSupplierResolved={() => undefined}
            onClear={() => s.invoice.mutate(null)}
          />
        )}
      </div>
      {s.assets.length > 0 && (
        <div className="mt-3 space-y-1" data-testid="order-assets">
          <V2Text as="p" variant="label">
            {t(`${K}.assets`, "Thẻ tài sản")}
          </V2Text>
          {s.assets.map((asset) => (
            <div key={asset.id} className="flex items-center gap-2">
              <V2Button
                size="sm"
                variant="link"
                className="h-auto p-0 font-mono"
                onClick={() => openAsset(asset.id)}
              >
                {asset.assetCode}
              </V2Button>
              <V2Text as="span" variant="helper" className="tabular-nums">
                {money(asset.originalCost)}
              </V2Text>
              <V2Badge variant="outline">
                {t(`${K}.assetStatus.${asset.status}`, asset.status)}
              </V2Badge>
            </div>
          ))}
        </div>
      )}
      <OrderReceiveModal
        open={s.receiveOpen}
        lines={s.pending}
        lockedStatus={locked}
        isLoading={s.accept.isPending}
        onCancel={() => s.setReceiveOpen(false)}
        onConfirm={(payload) => s.accept.mutate(payload)}
      />
      <ProcurementReasonModal
        open={Boolean(s.voidId)}
        title={t(`${K}.voidTitle`, "Hủy lần nhận này?")}
        isLoading={s.cancel.isPending}
        onCancel={() => s.setVoidId(null)}
        onConfirm={(reason) => s.cancel.mutate(reason)}
      />
    </DrawerSection>
  );
}
