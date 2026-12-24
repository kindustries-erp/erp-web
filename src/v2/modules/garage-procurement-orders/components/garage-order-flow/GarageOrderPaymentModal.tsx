import * as React from "react";

import { todayIsoDate } from "@/v2/core/procurement";
import {
  V2Button,
  V2Combobox,
  V2DatePicker,
  V2Modal,
  V2MoneyInput,
  V2Text,
  V2Textarea,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GARAGE_ORDER_PAYMENT_METHODS,
  type GarageOrderPaymentPayload,
} from "../../api/garageOrderFlowApi";
import { formatVnd } from "./garageOrderFlow.helper";

export interface GarageOrderPaymentModalProps {
  open: boolean;
  /** Số còn phải trả của đơn: giá trị điền sẵn và cũng là trần của phiếu chi */
  remaining: number;
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: (
    payload: Omit<GarageOrderPaymentPayload, "procurementOrderId">,
  ) => void;
}

const K = "v2.garageProcurementOrders.flow";

/** Lập phiếu chi cho đơn mua: số tiền không vượt phần còn phải trả. */
export function GarageOrderPaymentModal({
  open,
  remaining,
  isLoading = false,
  onCancel,
  onConfirm,
}: GarageOrderPaymentModalProps) {
  const { t } = useV2Translation();
  const [amount, setAmount] = React.useState<number | null>(remaining);
  const [transDate, setTransDate] = React.useState<string | null>(null);
  const [method, setMethod] = React.useState(GARAGE_ORDER_PAYMENT_METHODS[0]);
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setAmount(remaining);
    setTransDate(todayIsoDate());
    setMethod(GARAGE_ORDER_PAYMENT_METHODS[0]);
    setNote("");
  }, [open, remaining]);

  const invalid = !amount || amount <= 0 || amount > remaining || !transDate;
  const submit = () => {
    if (invalid || !amount || !transDate) return;
    onConfirm({
      amount,
      transDate,
      paymentMethod: method,
      ...(note.trim() ? { note: note.trim() } : {}),
    });
  };

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={t(`${K}.payTitle`, "Lập phiếu chi cho đơn mua")}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button size="sm" onClick={submit} disabled={invalid || isLoading}>
            {t(`${K}.pay`, "Lập phiếu chi")}
          </V2Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 text-sm">
        <V2Text as="p" variant="body-sm" className="text-muted-fg">
          {t(`${K}.remaining`, "Còn phải trả")}: {formatVnd(remaining)}
        </V2Text>
        <label className="flex flex-col gap-1">
          <V2Text as="span">{t(`${K}.amount`, "Số tiền chi")}</V2Text>
          <V2MoneyInput
            aria-label={t(`${K}.amount`, "Số tiền chi")}
            value={amount}
            max={remaining}
            onValueChange={setAmount}
          />
        </label>
        {amount !== null && amount > remaining && (
          <V2Text as="p" variant="body-sm" className="text-destructive">
            {t(`${K}.overRemaining`, "Số tiền chi vượt số còn phải trả")}
          </V2Text>
        )}
        <label className="flex flex-col gap-1">
          <V2Text as="span">{t(`${K}.date`, "Ngày chi")}</V2Text>
          <V2DatePicker value={transDate} onValueChange={setTransDate} />
        </label>
        <label className="flex flex-col gap-1">
          <V2Text as="span">{t(`${K}.method`, "Phương thức")}</V2Text>
          <V2Combobox
            aria-label={t(`${K}.method`, "Phương thức")}
            options={GARAGE_ORDER_PAYMENT_METHODS.map((value) => ({
              value,
              label: t(`${K}.methods.${value}`, value),
            }))}
            value={method}
            searchable={false}
            onValueChange={(value) => value && setMethod(String(value))}
          />
        </label>
        <label className="flex flex-col gap-1">
          <V2Text as="span">{t(`${K}.note`, "Ghi chú")}</V2Text>
          <V2Textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <V2Text as="p" variant="body-sm" className="text-xs text-muted-fg">
          {t(
            `${K}.payHint`,
            "Phiếu chi đi tiếp qua bước duyệt. Khi phiếu chuyển sang Đã chi, bút toán tự sinh và chờ kế toán duyệt.",
          )}
        </V2Text>
      </div>
    </V2Modal>
  );
}
