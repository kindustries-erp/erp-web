import * as React from "react";
import type { NetoffAllocationItem } from "@/v2/core/netoff";
import {
  V2AlertBanner,
  V2Button,
  V2DrawerRowList,
  V2Loading,
  V2Modal,
  V2Text,
} from "@/v2/shared/components";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { useInvoiceCashTransfer } from "./useInvoiceCashTransfer";

const K = "v2.invoices.netoff";

export interface InvoiceCashTransferModalProps {
  replacement: { id: string; invoiceNo: string };
  /** Các khoản đang cấn ở hóa đơn bị thay thế */
  items: NetoffAllocationItem[];
  onClose: () => void;
}

/** Xem trước và xác nhận chuyển tiền sang hóa đơn thay thế (mount khi mở). */
export const InvoiceCashTransferModal: React.FC<
  InvoiceCashTransferModalProps
> = ({ replacement, items, onClose }) => {
  const { t } = useV2Translation();
  const s = useInvoiceCashTransfer(replacement.id, items, onClose);
  const { plan } = s;
  const notice = s.error
    ? extractV2ApiError(s.error, t(`${K}.transferFailed`))
    : (s.blockedReason ?? (s.full ? t(`${K}.transferNothing`) : null));

  return (
    <V2Modal
      open
      onOpenChange={(next) => !next && onClose()}
      title={t(`${K}.transferTitle`, { no: replacement.invoiceNo })}
      size="md"
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button variant="outline" size="sm" onClick={onClose}>
            {t(`${K}.cancel`, "Hủy")}
          </V2Button>
          <V2Button size="sm" disabled={!s.canSubmit} onClick={s.submit}>
            {t(`${K}.transferSubmit`, "Chuyển tiền")}
          </V2Button>
        </div>
      }
    >
      {s.loading ? (
        <V2Loading className="py-6" text={t(`${K}.loading`)} />
      ) : (
        <div className="flex flex-col gap-3">
          <V2Text variant="body-sm" color="muted">
            {t(`${K}.transferHint`)}
          </V2Text>
          <V2DrawerRowList
            rows={[
              {
                key: "released",
                label: t(`${K}.transferred`, "Đã cấn ở HĐ cũ"),
                value: formatAmount(plan.released),
              },
              {
                key: "applied",
                label: t(`${K}.transferTo`, "Cấn vào HĐ mới"),
                value: formatAmount(plan.applied),
                valueClassName: "font-semibold",
              },
              {
                key: "returned",
                label: t(`${K}.transferReturn`, "Trả về dòng tiền"),
                value: formatAmount(plan.returned),
                hidden: plan.returned === 0,
              },
            ]}
          />
          {plan.locked > 0 && (
            <V2Text variant="body-sm" className="text-warning">
              {t(`${K}.transferReadOnly`, {
                amount: formatAmount(plan.locked),
              })}
            </V2Text>
          )}
          {notice && <V2AlertBanner>{notice}</V2AlertBanner>}
          <V2FlowIssues issues={s.issues} />
        </div>
      )}
    </V2Modal>
  );
};
InvoiceCashTransferModal.displayName = "InvoiceCashTransferModal";
