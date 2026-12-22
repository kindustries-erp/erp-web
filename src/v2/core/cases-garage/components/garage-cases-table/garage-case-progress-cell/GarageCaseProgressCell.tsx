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
  /** Chỉ hiện số tổng (cột Phải thu KH/BH, Tổng phải thu). */
  totalOnly?: boolean;
}

const money = (value: number) => formatGarageMoney(value) ?? "";

/** Ô thu/chi của phiếu: còn lại, đã thu/đã trả kèm %, tổng (ô chung `V2PaymentProgressCell`). */
export function GarageCaseProgressCell({
  kind,
  total,
  paid,
  balance,
  details,
  totalOnly,
}: GarageCaseProgressCellProps) {
  const { t } = useV2Translation();
  return (
    <V2PaymentProgressCell
      total={total}
      paid={paid}
      balance={balance}
      formatMoney={money}
      paidLabel={
        kind === "receivable"
          ? t("v2.garageCases.progress.received", "Đã thu")
          : t("v2.garageCases.progress.paidOut", "Đã trả")
      }
      details={details}
      totalOnly={totalOnly}
      detailsTitle={
        kind === "receivable"
          ? t("v2.garageCases.progress.receiptsTitle", "Phiếu thu")
          : t("v2.garageCases.progress.paymentsTitle", "Phiếu chi")
      }
    />
  );
}
