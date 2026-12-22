import * as React from "react";
import { V2Button, V2Modal, V2Text, V2Textarea } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";

const K = "v2.invoices.relation";
const MAX_REASON = 500;

export interface InvoiceUnmatchModalProps {
  /** Số hóa đơn điều chỉnh đang bỏ ghép */
  invoiceNo: string;
  busy?: boolean;
  onCancel: () => void;
  /** Chỉ gọi khi đã có lý do */
  onConfirm: (reason: string) => void;
}

/** Xác nhận bỏ ghép, bắt buộc lý do (mount khi mở). */
export const InvoiceUnmatchModal: React.FC<InvoiceUnmatchModalProps> = ({
  invoiceNo,
  busy = false,
  onCancel,
  onConfirm,
}) => {
  const { t } = useV2Translation();
  const [reason, setReason] = React.useState("");
  const [missing, setMissing] = React.useState(false);
  const label = t(`${K}.unmatchReason`, "Lý do bỏ ghép");

  const submit = () => {
    const value = reason.trim();
    if (value) onConfirm(value);
    else setMissing(true);
  };

  return (
    <V2Modal
      open
      onOpenChange={(next) => !next && onCancel()}
      title={t(`${K}.unmatchTitle`, { no: invoiceNo })}
      size="md"
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button variant="outline" size="sm" onClick={onCancel}>
            {t("v2.invoices.actions.cancel", "Hủy")}
          </V2Button>
          <V2Button
            variant="destructive"
            size="sm"
            disabled={busy}
            onClick={submit}
          >
            {t(`${K}.unmatch`, "Bỏ ghép")}
          </V2Button>
        </div>
      }
    >
      <div className="flex flex-col gap-2">
        <V2Text variant="body-sm" color="muted">
          {t(`${K}.unmatchHint`)}
        </V2Text>
        <V2Textarea
          aria-label={label}
          rows={3}
          maxLength={MAX_REASON}
          value={reason}
          placeholder={t(`${K}.unmatchReasonPlaceholder`, "Nhập lý do")}
          onChange={(event) => {
            setReason(event.target.value);
            setMissing(false);
          }}
        />
        {missing && (
          <V2Text variant="body-sm" className="text-destructive">
            {t(`${K}.unmatchReasonRequired`, "Vui lòng nhập lý do")}
          </V2Text>
        )}
      </div>
    </V2Modal>
  );
};
InvoiceUnmatchModal.displayName = "InvoiceUnmatchModal";
