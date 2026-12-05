import * as React from "react";
import { Download } from "lucide-react";
import {
  buildPaymentCardFileName,
  exportCardImage,
  TransferQrPreview,
} from "@/v2/core/transfer-qr-core";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CashflowPaymentQrFields } from "./CashflowPaymentQrFields";
import { useCashflowPaymentQrSection } from "./CashflowPaymentQrSection.hook";
import type { CashflowPaymentQrSectionProps } from "./CashflowPaymentQrSection.type";

/**
 * Nhóm Chuyển khoản & QR của phiếu thu chi: thông tin tài khoản nhận (trái) và thẻ QR VietQR (phải).
 * Phiếu thu dùng tài khoản công ty, phiếu chi dùng tài khoản đối tượng. Không có `onChange` là chỉ xem.
 */
export function CashflowPaymentQrSection(props: CashflowPaymentQrSectionProps) {
  const { t } = useV2Translation();
  const qr = useCashflowPaymentQrSection(props);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = React.useState(false);

  const download = async () => {
    if (!qr.qrDataUrl) return;
    const fileName = buildPaymentCardFileName({
      bankCode: qr.info.bankCode || qr.info.bin || "BANK",
      accountNumber: qr.info.accountNumber || "acc",
      amount: props.amount,
      mode: qr.mode,
    });
    setExporting(true);
    try {
      if (
        cardRef.current &&
        (await exportCardImage({ cardElement: cardRef.current, fileName }))
      )
        return;
      const a = document.createElement("a");
      a.href = qr.qrDataUrl;
      a.download = `${fileName}.png`;
      a.click();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="grid grid-cols-1 items-start gap-4 md:grid-cols-2"
      data-testid="cashflow-payment-qr"
    >
      <CashflowPaymentQrFields qr={qr} section={props} />
      <div className="flex w-full flex-col items-center gap-3">
        <TransferQrPreview
          qrDataUrl={qr.qrDataUrl}
          companyInfo={props.companyInfo}
          target={qr.target}
          amount={props.amount}
          content={qr.info.content}
          mode={qr.mode}
          cardRef={cardRef}
        />
        {qr.qrDataUrl ? (
          <V2Button
            variant="outline"
            size="xs"
            onClick={() => void download()}
            disabled={exporting}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            data-testid="cashflow-qr-download"
          >
            {t("v2.cashflowVouchers.qr.download")}
          </V2Button>
        ) : (
          <V2Text variant="caption" color="muted">
            {t("v2.cashflowVouchers.qr.empty")}
          </V2Text>
        )}
      </div>
    </div>
  );
}
