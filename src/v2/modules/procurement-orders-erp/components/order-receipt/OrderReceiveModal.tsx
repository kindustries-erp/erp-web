import * as React from "react";
import { todayIsoDate } from "@/v2/core/procurement";
import {
  DrawerField,
  V2Button,
  V2Combobox,
  V2DatePicker,
  V2Modal,
  V2NumberInput,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  OrderAcceptPayload,
  OrderInvoiceStatus,
} from "../../api/orderReceiptApi";
import {
  isValidReceiptQty,
  type PendingReceiptLine,
} from "./orderReceipt.helper";

const K = "v2.procurementOrdersErp.receipt";

export interface OrderReceiveModalProps {
  open: boolean;
  lines: PendingReceiptLine[];
  /** Đơn đã chốt tình trạng hóa đơn thì không đổi được */
  lockedStatus: OrderInvoiceStatus | null;
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: (payload: OrderAcceptPayload) => void;
}

/** Xác nhận đã nhận: số lượng từng dòng, ngày nhận và tình trạng hóa đơn. */
export function OrderReceiveModal({
  open,
  lines,
  lockedStatus,
  isLoading = false,
  onCancel,
  onConfirm,
}: OrderReceiveModalProps) {
  const { t } = useV2Translation();
  const [qty, setQty] = React.useState<Record<string, number | null>>({});
  const [date, setDate] = React.useState<string | null>(todayIsoDate());
  const [status, setStatus] = React.useState<OrderInvoiceStatus>("PENDING");

  React.useEffect(() => {
    if (!open) return;
    setQty({});
    setDate(todayIsoDate());
    setStatus(lockedStatus ?? "PENDING");
  }, [open, lockedStatus]);

  const qtyOf = (line: PendingReceiptLine) =>
    line.id in qty ? qty[line.id] : line.remaining;
  const items = lines
    .map((line) => ({ orderLineId: line.id, qty: qtyOf(line) ?? 0 }))
    .filter((item) => item.qty > 0);
  const invalid =
    !date ||
    !items.length ||
    lines.some((l) => !isValidReceiptQty(l, qtyOf(l)));
  const statusLabel = (value: OrderInvoiceStatus) =>
    t(
      `${K}.invoiceStatus.${value}`,
      value === "PENDING" ? "Có hoặc chờ hóa đơn" : "Không có hóa đơn",
    );

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={t(`${K}.accept`, "Xác nhận đã nhận")}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            size="sm"
            disabled={invalid || isLoading}
            onClick={() =>
              date &&
              onConfirm({ items, invoiceStatus: status, receivedDate: date })
            }
          >
            {t(`${K}.accept`, "Xác nhận đã nhận")}
          </V2Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 text-sm">
        {lines.map((line) => (
          <div key={line.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <V2Text as="p" variant="body-sm" className="font-medium">
                {line.name}
              </V2Text>
              <V2Text as="p" variant="helper" color="muted">
                {t(`${K}.remaining`, "Còn phải nhận")}: {line.remaining}
              </V2Text>
            </div>
            <V2NumberInput
              className="w-24 text-right"
              aria-label={`${t(`${K}.qty`, "Số lượng nhận")} ${line.name}`}
              min={0}
              max={line.remaining}
              decimals={line.isAsset ? 0 : 3}
              value={qtyOf(line)}
              onValueChange={(value) =>
                setQty((prev) => ({ ...prev, [line.id]: value }))
              }
            />
          </div>
        ))}
        <DrawerField label={t(`${K}.date`, "Ngày nhận")}>
          <V2DatePicker
            value={date}
            maxDate={todayIsoDate()}
            onValueChange={setDate}
          />
        </DrawerField>
        <DrawerField label={t(`${K}.invoice`, "Hóa đơn mua")}>
          <V2Combobox
            aria-label={t(`${K}.invoice`, "Hóa đơn mua")}
            options={(["PENDING", "NONE"] as const).map((value) => ({
              value,
              label: statusLabel(value),
            }))}
            value={status}
            searchable={false}
            disabled={Boolean(lockedStatus)}
            onValueChange={(v) => v && setStatus(v as OrderInvoiceStatus)}
          />
        </DrawerField>
        <V2Text as="p" variant="helper" color="muted">
          {t(
            `${K}.hint`,
            "Mỗi tài sản nhận thành một thẻ nháp. Bút toán ghi tăng tự sinh và chờ kế toán duyệt.",
          )}
        </V2Text>
      </div>
    </V2Modal>
  );
}
