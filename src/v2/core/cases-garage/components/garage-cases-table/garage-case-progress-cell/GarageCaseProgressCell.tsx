import type * as React from "react";
import { V2PaymentProgressCell } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases";

export interface GarageCaseProgressCellProps {
  kind: "receivable" | "payable";
  /** Tổng phải thu hoặc tổng chi phí; null khi chưa ghi nhận. */
  total: number | null;
  paid: number;
  /** Còn thu/còn trả do API tính; null khi phiếu chưa hoàn thành. */
  balance: number | null;
  /** Nội dung popup phiếu thu chi. */
  details?: React.ReactNode;
}

const money = (value: number) => formatGarageMoney(value) ?? "";

/** Ô thu/chi của phiếu: số tổng ở trên, còn lại ở dưới (ô chung `V2PaymentProgressCell`). */
export function GarageCaseProgressCell({
  kind,
  total,
  paid,
  balance,
  details,
}: GarageCaseProgressCellProps) {
  const { t } = useV2Translation();
  return (
    <V2PaymentProgressCell
      total={total}
      paid={paid}
      balance={balance}
      formatMoney={money}
      details={details}
      totalFirst
      settledLabel={
        kind === "receivable"
          ? t("v2.garageCases.progress.receivedAll", "Đã thu đủ")
          : t("v2.garageCases.progress.paidOutAll", "Đã trả đủ")
      }
      openLabel={t("v2.garageCases.progress.notCompleted", "Chưa hoàn thành")}
      detailsTitle={
        kind === "receivable"
          ? t("v2.garageCases.progress.receiptsTitle", "Phiếu thu")
          : t("v2.garageCases.progress.paymentsTitle", "Phiếu chi")
      }
    />
  );
}
