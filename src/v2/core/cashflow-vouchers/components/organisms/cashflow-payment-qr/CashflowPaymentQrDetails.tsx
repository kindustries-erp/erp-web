import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowPaymentQrController } from "./CashflowPaymentQrSection.hook";
import { CashflowQrDetails } from "./CashflowPaymentQrSection.type";

interface Props {
  qr: CashflowPaymentQrController;
  details: CashflowQrDetails;
}

/** Tài khoản nhận và nội dung ghi trong mã QR, chỉ xem. */
export function CashflowPaymentQrDetails({ qr, details }: Props) {
  const { t } = useV2Translation();
  if (details === CashflowQrDetails.NONE) return null;
  const { info, target } = qr;
  const row = (key: string, value: string, copyable = false) => ({
    key,
    label: t(`v2.cashflowVouchers.qr.view.${key}`),
    value: value || "—",
    copyable: copyable && !!value,
    copyText: value || undefined,
  });
  return (
    <div data-testid="cashflow-qr-details">
      <V2DrawerRowList
        rows={[
          row("bank", target?.bankCode || info.bankCode),
          row("accountNumber", info.accountNumber, true),
          row("accountName", info.accountName),
          ...(details === CashflowQrDetails.FULL
            ? [row("content", info.content, true)]
            : []),
        ]}
      />
    </div>
  );
}
