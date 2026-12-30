import * as React from "react";
import { V2Badge, V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { V2Popover } from "../v2-popover";
import {
  resolvePaymentProgress,
  type V2PaymentProgressState,
} from "./v2PaymentProgress.helper";
import type { V2PaymentProgressCellProps } from "./V2PaymentProgressCell.type";
import { V2PaymentTotalFirst } from "./V2PaymentTotalFirst";

const VARIANTS = {
  paid: "success",
  partial: "warning",
  unpaid: "secondary",
  open: "outline",
} as const satisfies Record<V2PaymentProgressState, string>;

const muted = (children: React.ReactNode) => (
  <V2Text as="span" variant="caption" color="muted">
    {children}
  </V2Text>
);

/**
 * Ô tiền thống nhất cho thu/chi: dòng chính là CÒN LẠI (đủ thì badge "Đã đủ"), dòng phụ "Đã thu X · %",
 * dòng cuối "Tổng T". Chưa chốt còn lại (`balance` null) thì dòng chính là đã thu kèm %.
 * `totalFirst`: tổng ở trên, còn lại ở dưới (`V2PaymentTotalFirst`). Có `details` thì bấm mở popup danh sách phiếu.
 */
export function V2PaymentProgressCell({
  total,
  paid,
  balance,
  paidLabel,
  formatMoney = formatAmount,
  details,
  detailsTitle,
  totalFirst = false,
  settledLabel,
  openLabel,
  className,
}: V2PaymentProgressCellProps) {
  const { t } = useV2Translation();
  const progress = resolvePaymentProgress(total, paid, balance);
  if (!progress) {
    return (
      <V2Text
        as="span"
        variant="caption"
        color="muted"
        className="block text-right"
      >
        —
      </V2Text>
    );
  }
  const paidText = paidLabel ?? t("v2.paymentProgress.paid", "Đã thu");
  const rate =
    progress.rate !== null ? (
      <V2Badge variant={VARIANTS[progress.state]} size="xs">
        {progress.rate}%
      </V2Badge>
    ) : null;
  const totalLine = muted(
    `${t("v2.paymentProgress.total", "Tổng")} ${total === null ? "—" : formatMoney(total)}`,
  );

  const settledText = settledLabel ?? t("v2.paymentProgress.settled", "Đã đủ");
  const body = totalFirst ? (
    <V2PaymentTotalFirst
      total={total}
      balance={balance}
      formatMoney={formatMoney}
      settledLabel={settledText}
      openLabel={openLabel ?? t("v2.paymentProgress.open", "Chưa chốt")}
    />
  ) : balance === null ? (
    <>
      <V2Stack className="flex-row items-center justify-end gap-1">
        {muted(`${paidText}:`)}
        <V2Text as="span" variant="caption" weight="semibold">
          {formatMoney(paid)}
        </V2Text>
        {rate}
      </V2Stack>
      {totalLine}
    </>
  ) : (
    <>
      {balance <= 0 ? (
        <V2Badge variant="success" size="xs">
          {settledText}
        </V2Badge>
      ) : (
        <V2Text as="span" weight="semibold">
          {formatMoney(balance)}
        </V2Text>
      )}
      {paid > 0 && (
        <V2Stack className="flex-row items-center justify-end gap-1">
          {muted(`${paidText} ${formatMoney(paid)}`)}
          {rate}
        </V2Stack>
      )}
      {totalLine}
    </>
  );

  const content = (
    <V2Stack
      className={cn(
        "w-full items-end leading-tight tabular-nums",
        details && "cursor-pointer rounded-sm hover:bg-surface-hover",
        className,
      )}
    >
      {body}
    </V2Stack>
  );
  if (!details) return content;
  return (
    <V2Popover
      side="bottom"
      align="end"
      title={detailsTitle ?? t("v2.paymentProgress.details", "Phiếu thu chi")}
      closeAriaLabel={t("v2.paymentProgress.close", "Đóng")}
      className="w-[360px]"
      content={details}
    >
      <button
        type="button"
        className="block w-full text-right"
        aria-label={t("v2.paymentProgress.details", "Phiếu thu chi")}
        // Ô nằm trong dòng bảng: không để click mở drawer của dòng.
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </button>
    </V2Popover>
  );
}
