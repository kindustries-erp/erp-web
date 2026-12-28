import * as React from "react";
import { Download } from "lucide-react";
import {
  buildPaymentCardFileName,
  exportCardImage,
  TransferQrCardVariant,
  TransferQrPaymentCard,
  TransferQrPreview,
} from "@/v2/core/transfer-qr-core";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { CashflowPaymentQrDetails } from "./CashflowPaymentQrDetails";
import { CashflowPaymentQrFields } from "./CashflowPaymentQrFields";
import { useCashflowPaymentQrSection } from "./CashflowPaymentQrSection.hook";
import {
  CashflowQrDetails,
  type CashflowPaymentQrSectionProps,
} from "./CashflowPaymentQrSection.type";

/**
 * Nhóm Chuyển khoản & QR của phiếu thu chi: thông tin tài khoản nhận (trái) và thẻ QR VietQR (phải).
 * Phiếu thu dùng tài khoản công ty, phiếu chi dùng tài khoản đối tượng. Không có `onChange` là chỉ xem.
 */
export function CashflowPaymentQrSection(props: CashflowPaymentQrSectionProps) {
  const { t } = useV2Translation();
  const qr = useCashflowPaymentQrSection(props);
  const cardRef = React.useRef<HTMLDivElement>(null);
  // Cột hẹp chỉ xem: ghi tài khoản bằng dòng chữ, không dùng ô khóa.
  const viewOnly = !!props.stacked && !qr.editable && !!qr.qrDataUrl;
  const card = {
    companyInfo: props.companyInfo,
    target: qr.target,
    amount: props.amount,
    content: qr.info.content,
    mode: qr.mode,
  };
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

  // Cột hẹp: nút là chân thẻ QR; hai cột: nút riêng dưới thẻ đủ thông tin.
  const downloadButton = (
    <V2Button
      variant={props.stacked ? "ghost" : "outline"}
      fullWidth
      className={cn(
        "h-11 text-sm font-medium sm:h-10",
        props.stacked
          ? "rounded-none focus-visible:ring-inset"
          : "max-w-[340px]",
      )}
      onClick={() => void download()}
      isLoading={exporting}
      loadingText={t("v2.cashflowVouchers.qr.downloading")}
      leftIcon={<Download className="h-4 w-4" />}
      data-testid="cashflow-qr-download"
    >
      {t("v2.cashflowVouchers.qr.download")}
    </V2Button>
  );

  return (
    <div
      className={cn(
        "grid grid-cols-1 items-start gap-4",
        !props.stacked && "md:grid-cols-2",
      )}
      data-testid="cashflow-payment-qr"
    >
      {viewOnly ? (
        <CashflowPaymentQrDetails
          qr={qr}
          details={props.details ?? CashflowQrDetails.FULL}
        />
      ) : (
        <CashflowPaymentQrFields qr={qr} section={props} />
      )}
      <div className="flex w-full flex-col items-center gap-3">
        <TransferQrPreview
          {...card}
          qrDataUrl={qr.qrDataUrl}
          cardRef={props.stacked ? undefined : cardRef}
          variant={
            props.stacked
              ? TransferQrCardVariant.QR_ONLY
              : TransferQrCardVariant.FULL
          }
          footer={props.stacked ? downloadButton : undefined}
        />
        {/* Ảnh tải về gửi ra ngoài nên vẫn là thẻ đủ thông tin, dựng ngoài màn hình. */}
        {props.stacked && qr.qrDataUrl && (
          <div
            aria-hidden
            className="pointer-events-none fixed -left-[9999px] top-0 w-[340px]"
            data-testid="cashflow-qr-export-card"
          >
            <TransferQrPaymentCard
              {...card}
              qrDataUrl={qr.qrDataUrl}
              cardRef={cardRef}
            />
          </div>
        )}
        {qr.qrDataUrl ? (
          !props.stacked && downloadButton
        ) : (
          <V2Text variant="caption" color="muted">
            {t("v2.cashflowVouchers.qr.empty")}
          </V2Text>
        )}
      </div>
    </div>
  );
}
