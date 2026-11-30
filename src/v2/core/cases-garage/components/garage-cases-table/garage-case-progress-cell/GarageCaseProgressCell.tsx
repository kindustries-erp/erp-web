import { V2Badge, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases";
import {
  resolveCaseProgress,
  type GarageCaseProgressState,
} from "./garageCaseProgress.helper";

export interface GarageCaseProgressCellProps {
  kind: "receivable" | "payable";
  /** Tổng phải thu hoặc tổng chi phí; null khi chưa ghi nhận. */
  total: number | null;
  paid: number;
  balance: number | null;
}

const VARIANTS = {
  paid: "success",
  partial: "warning",
  unpaid: "secondary",
  open: "outline",
} as const satisfies Record<GarageCaseProgressState, string>;

/** Hai dòng: đã thu/đã trả kèm phần trăm, và tổng. */
export function GarageCaseProgressCell({
  kind,
  total,
  paid,
  balance,
}: GarageCaseProgressCellProps) {
  const { t } = useV2Translation();
  const progress = resolveCaseProgress(total, paid, balance);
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
  const paidLabel =
    kind === "receivable"
      ? t("v2.garageCases.progress.received", "Đã thu")
      : t("v2.garageCases.progress.paidOut", "Đã trả");
  const balanceLabel =
    kind === "receivable"
      ? t("v2.garageCases.columns.outstandingAmount", "Còn phải thu")
      : t("v2.garageCases.columns.remainingPayable", "Còn phải trả");
  const title =
    balance === null
      ? undefined
      : `${balanceLabel}: ${formatGarageMoney(balance)}`;

  return (
    <V2Stack
      className="w-full items-end leading-tight tabular-nums"
      title={title}
    >
      <V2Stack className="flex-row items-center justify-end gap-1">
        <V2Text as="span" variant="caption" color="muted">
          {paidLabel}:
        </V2Text>
        <V2Text as="span" variant="caption" weight="semibold">
          {formatGarageMoney(paid)}
        </V2Text>
        {progress.rate !== null && (
          <V2Badge variant={VARIANTS[progress.state]} size="xs">
            {progress.rate}%
          </V2Badge>
        )}
      </V2Stack>
      <V2Text as="span" variant="caption" color="muted">
        {t("v2.garageCases.progress.total", "Tổng")}:{" "}
        {total === null ? "—" : formatGarageMoney(total)}
      </V2Text>
    </V2Stack>
  );
}
