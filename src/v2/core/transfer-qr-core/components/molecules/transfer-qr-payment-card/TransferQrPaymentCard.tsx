import * as React from "react";
import { VIETQR_BANKS } from "../../../domain/constants/vietQrBanks";
import { getBankLogoUrl } from "../../../domain/constants/defaultBankOptions";
import "../../../transferQr.locale";
import {
  TransferQrCardVariant,
  TransferQrMode,
} from "../../../transferQr.enum";
import type {
  TransferQrCompanyInfo,
  TransferQrAccountOption,
} from "../../../transferQr.types";
import { VIETQR_V_CENTER_ICON } from "../../../assets/vietQrBrandAssets";
import { TransferQrPaymentCardHeader } from "./TransferQrPaymentCardHeader";
import { TransferQrPaymentCardDetails } from "./TransferQrPaymentCardDetails";
import { TransferQrPaymentCardQrBlock } from "./TransferQrPaymentCardQrBlock";

export interface TransferQrPaymentCardProps {
  qrDataUrl: string;
  companyInfo?: TransferQrCompanyInfo;
  target: Pick<
    TransferQrAccountOption,
    "bin" | "bankCode" | "accountNumber" | "accountName" | "logoUrl"
  > | null;
  amount?: number | null;
  content?: string;
  mode?: TransferQrMode;
  cardRef?: React.Ref<HTMLDivElement>;
  className?: string;
  variant?: TransferQrCardVariant;
  /** Thao tác ở chân thẻ, chỉ dùng với `QR_ONLY` (thẻ khác được chụp thành ảnh). */
  footer?: React.ReactNode;
}

export function TransferQrPaymentCard({
  qrDataUrl,
  companyInfo,
  target,
  amount,
  content,
  mode = TransferQrMode.PAY_TO_SUPPLIER,
  cardRef,
  className,
  variant = TransferQrCardVariant.FULL,
  footer,
}: TransferQrPaymentCardProps) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const [companyLogoFailed, setCompanyLogoFailed] = React.useState(false);
  const isReceive = mode === TransferQrMode.RECEIVE_FROM_CUSTOMER;

  const bankInfo = React.useMemo(() => {
    if (!target) return null;
    return VIETQR_BANKS.find(
      (b) => b.bin === target.bin || b.code === target.bankCode,
    );
  }, [target]);

  const bankLogoUrl =
    target?.logoUrl !== undefined && target?.logoUrl !== null
      ? target.logoUrl
      : bankInfo?.logoUrl ||
        (bankInfo?.code
          ? getBankLogoUrl(bankInfo.code)
          : target?.bankCode
            ? getBankLogoUrl(target.bankCode)
            : null);

  React.useEffect(() => {
    setImgFailed(false);
  }, [bankLogoUrl]);

  React.useEffect(() => {
    setCompanyLogoFailed(false);
  }, [companyInfo?.logo]);

  const centerLogoSrc =
    isReceive && companyInfo?.logo && !companyLogoFailed
      ? companyInfo.logo
      : VIETQR_V_CENTER_ICON;

  const handleCenterLogoError = () => {
    if (isReceive && companyInfo?.logo) {
      setCompanyLogoFailed(true);
    }
  };

  const formattedAmount =
    amount != null && amount > 0
      ? `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`
      : "";

  const displayAccountName = isReceive
    ? companyInfo?.companyName || target?.accountName || "CÔNG TY"
    : target?.accountName || "-";

  const isHorizontal = variant === TransferQrCardVariant.HORIZONTAL;
  const qrBlock = (
    <TransferQrPaymentCardQrBlock
      qrDataUrl={qrDataUrl}
      centerLogoSrc={centerLogoSrc}
      onCenterLogoError={handleCenterLogoError}
      bankLogoUrl={bankLogoUrl}
      imgFailed={imgFailed}
      onBankLogoError={() => setImgFailed(true)}
      bankInfo={bankInfo}
      targetBankCode={target?.bankCode}
      compact={isHorizontal}
    />
  );
  if (variant === TransferQrCardVariant.QR_ONLY)
    return (
      <div
        ref={cardRef}
        className={
          className ??
          "w-fit overflow-hidden rounded-2xl border border-border bg-white text-foreground select-none"
        }
        data-testid="transfer-qr-only"
      >
        <div className="px-6">{qrBlock}</div>
        {footer && (
          <div className="border-t border-border bg-card">{footer}</div>
        )}
      </div>
    );

  const detailsBlock = (
    <TransferQrPaymentCardDetails
      isReceive={isReceive}
      displayAccountName={displayAccountName}
      accountNumber={target?.accountNumber}
      formattedAmount={formattedAmount}
      content={content}
      stacked={isHorizontal}
    />
  );

  return (
    <div
      ref={cardRef}
      className={
        className ??
        (isHorizontal
          ? "w-full rounded-2xl border border-border bg-white p-3.5 text-foreground select-none"
          : "w-full max-w-[340px] rounded-2xl border border-border bg-white p-4 shadow-lg text-foreground select-none")
      }
    >
      {variant === TransferQrCardVariant.FULL && (
        <TransferQrPaymentCardHeader
          isReceive={isReceive}
          companyInfo={companyInfo}
          displayAccountName={displayAccountName}
        />
      )}

      {isHorizontal ? (
        <div className="flex items-center gap-4">
          {qrBlock}
          <div className="flex-1 min-w-0">{detailsBlock}</div>
        </div>
      ) : (
        <>
          {qrBlock}
          {detailsBlock}
        </>
      )}
    </div>
  );
}
