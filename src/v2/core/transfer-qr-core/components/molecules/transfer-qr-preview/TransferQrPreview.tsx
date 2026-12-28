import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import "../../../transferQr.locale";
import { TransferQrPaymentCard } from "../transfer-qr-payment-card";
import {
  TransferQrCardVariant,
  TransferQrMode,
} from "../../../transferQr.enum";
import {
  type TransferQrCompanyInfo,
  type TransferQrAccountOption,
} from "../../../transferQr.types";

export interface TransferQrPreviewProps {
  qrDataUrl: string | null;
  companyInfo?: TransferQrCompanyInfo;
  target?: Pick<
    TransferQrAccountOption,
    "bin" | "bankCode" | "accountNumber" | "accountName" | "logoUrl"
  > | null;
  amount?: number | null;
  content?: string;
  mode?: TransferQrMode;
  cardRef?: React.Ref<HTMLDivElement>;
  variant?: TransferQrCardVariant;
  /** Thao tác ở chân thẻ `QR_ONLY`. */
  footer?: React.ReactNode;
}

/** Xem trước Thẻ mã QR chuyển khoản thương hiệu (cột phải). */
export function TransferQrPreview({
  qrDataUrl,
  companyInfo,
  target = null,
  amount,
  content,
  mode = TransferQrMode.PAY_TO_SUPPLIER,
  cardRef,
  variant = TransferQrCardVariant.FULL,
  footer,
}: TransferQrPreviewProps) {
  const { t } = useV2Translation();

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {qrDataUrl ? (
        <TransferQrPaymentCard
          qrDataUrl={qrDataUrl}
          companyInfo={companyInfo}
          target={target}
          amount={amount}
          content={content}
          mode={mode}
          cardRef={cardRef}
          variant={variant}
          footer={footer}
        />
      ) : (
        <div
          className={cn(
            "flex w-full max-w-[340px] items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 p-6 text-center",
            variant === TransferQrCardVariant.FULL ? "h-64" : "h-28",
          )}
        >
          <V2Text variant="body-sm" color="muted">
            {t("v2.transferQr.preview.empty")}
          </V2Text>
        </div>
      )}
    </div>
  );
}
