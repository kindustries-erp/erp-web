import * as React from "react";
import {
  V2Button,
  V2LinkSelectionModal,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatReceiptDay,
  matchSelectionError,
  toMatchInputs,
  type InvoiceMatchedReceipt,
  type ReceiptInvoiceCandidates,
  type ReceiptInvoiceMatchInput,
  type ReceiptInvoiceTarget,
} from "../../../domain/receiptInvoice";
import { ReceiptInvoiceCandidateTable } from "./ReceiptInvoiceCandidateTable";
import "../../../receiptInvoices.locale";

const P = "v2.receiptInvoices";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

export interface ReceiptInvoiceMatchModalProps {
  /** Dòng đang tìm chứng từ; null là đóng */
  target: ReceiptInvoiceTarget | null;
  data?: ReceiptInvoiceCandidates;
  loading?: boolean;
  saving?: boolean;
  /** Phiếu nhập đã khớp với dòng hóa đơn đang mở */
  matched?: InvoiceMatchedReceipt[];
  onSubmit: (items: ReceiptInvoiceMatchInput[]) => void;
  onRemove: (matchId: string) => void;
  /** Lập phiếu nhập từ đơn mua còn chờ hàng */
  onReceiveOrder?: (orderId: string) => void;
  onClose: () => void;
}

/** Cửa sổ chọn phiếu nhập cho một dòng hóa đơn */
export function ReceiptInvoiceMatchModal({
  target,
  data,
  loading = false,
  saving = false,
  matched = [],
  onSubmit,
  onRemove,
  onReceiveOrder,
  onClose,
}: ReceiptInvoiceMatchModalProps) {
  const { t } = useV2Translation();
  const [picked, setPicked] = React.useState<Record<string, number>>({});
  const targetId = target?.id;
  React.useEffect(() => setPicked({}), [targetId]);

  const rows = data?.items ?? [];
  const openQty = data?.openQty ?? 0;
  const orders = data?.openOrders ?? [];
  const error = matchSelectionError(openQty, picked, rows);
  const total = Object.values(picked).reduce((sum, qty) => sum + qty, 0);
  const empty = loading
    ? t("v2.common.loading", "Đang tải...")
    : data && data.openQty === null
      ? t(`${P}.pick.notReady`)
      : t(`${P}.pick.empty`);

  return (
    <V2LinkSelectionModal
      open={Boolean(target)}
      onClose={onClose}
      title={t(`${P}.pick.title`)}
      description={t(`${P}.pick.hint`)}
      size="2xl"
      className="z-[700]"
      overlayClassName="z-[699]"
      footerActions={
        <V2Button
          disabled={Boolean(error) || saving}
          isLoading={saving}
          onClick={() => onSubmit(toMatchInputs(picked, rows))}
        >
          {t(`${P}.pick.submit`, "Khớp")}
        </V2Button>
      }
    >
      <V2Stack gap="xs">
        <V2Text variant="body-sm" className="font-medium">
          {target?.label}
        </V2Text>
        <V2Text variant="body-sm" className="text-muted-fg">
          {`${t(`${P}.pick.open`, "Còn cần khớp")}: ${num(openQty)} · ${t(`${P}.pick.picked`, "Đã chọn")}: ${num(total)}`}
        </V2Text>
      </V2Stack>
      {matched.map((row) => (
        <div
          key={row.id}
          className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-1"
        >
          <V2Text variant="body-sm">
            {`${t(`${P}.pick.matched`, "Đã khớp")}: ${row.receiptNo} · ${formatReceiptDay(row.receiptDate)} · ${num(row.qty)}`}
          </V2Text>
          <V2Button
            variant="ghost"
            size="sm"
            aria-label={`${t(`${P}.actions.remove`, "Gỡ")} ${row.receiptNo}`}
            onClick={() => onRemove(row.id)}
          >
            {t(`${P}.actions.remove`, "Gỡ")}
          </V2Button>
        </div>
      ))}
      <ReceiptInvoiceCandidateTable
        rows={rows}
        openQty={openQty}
        picked={picked}
        onChange={setPicked}
        emptyLabel={empty}
      />
      {(error === "OVER_LINE" || error === "OVER_TOTAL") && (
        <V2Text variant="body-sm" role="alert" className="text-destructive">
          {t(`${P}.pick.${error}`)}
        </V2Text>
      )}
      {orders.length > 0 && (
        <V2Stack gap="xs">
          <V2Text variant="body-sm" className="font-medium">
            {t(`${P}.pick.openOrders`, "Đơn mua còn chờ nhận hàng")}
          </V2Text>
          <V2Text variant="body-sm" className="text-muted-fg">
            {t(`${P}.pick.openOrdersHint`)}
          </V2Text>
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="flex items-center justify-between gap-2"
            >
              <V2Text variant="body-sm">
                {`${order.orderNo} · ${formatReceiptDay(order.orderDate)} · ${t(`${P}.pick.remaining`, "còn")} ${num(order.remainingQty)}`}
              </V2Text>
              {onReceiveOrder && (
                <V2Button
                  variant="outline"
                  size="sm"
                  onClick={() => onReceiveOrder(order.orderId)}
                >
                  {t(`${P}.pick.receive`, "Lập phiếu nhập")}
                </V2Button>
              )}
            </div>
          ))}
        </V2Stack>
      )}
    </V2LinkSelectionModal>
  );
}
