import type * as React from "react";
import { Trash } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { garageVoucherNoDebtHintKey } from "../garageVoucherNoDebt.rule";
import type {
  GarageVoucherCaseOther,
  GarageVoucherCaseSplitItem,
} from "../garageVoucherCaseSplit.rule";
import { GarageVoucherCaseOtherRow } from "./GarageVoucherCaseOtherRow";
import {
  GarageVoucherDebtLineTable,
  type GarageVoucherDebtLineTableProps,
} from "./GarageVoucherDebtLineTable";

export interface GarageVoucherCaseDebtCardProps extends GarageVoucherDebtLineTableProps {
  item: GarageVoucherCaseSplitItem;
  index: number;
  casePicker: React.ReactNode;
  /** Không có khoản để chọn thì nhập một số tiền cho cả phiếu dịch vụ. */
  onManualAmountChange: (amount: number | null) => void;
  onRemove: () => void;
  /** Không truyền thì không có dòng "Khác của phiếu này" (nội dung không trừ nợ). */
  onOtherToggle?: () => void;
  onOtherChange?: (other: GarageVoucherCaseOther) => void;
  otherNoteError?: boolean;
  /** Nội dung phiếu không trừ công nợ (đổi câu giải thích của ô nhập một số). */
  nonDebt?: boolean;
  loading?: boolean;
  loadError?: boolean;
  onRetry?: () => void;
}

/** Một phiếu dịch vụ trong phiếu thu chi: ô chọn phiếu, rồi bảng khoản nợ hoặc một ô số tiền. */
export function GarageVoucherCaseDebtCard({
  item,
  index,
  casePicker,
  onManualAmountChange,
  onRemove,
  onOtherToggle,
  onOtherChange,
  otherNoteError,
  nonDebt,
  loading,
  loadError,
  onRetry,
  ...table
}: GarageVoucherCaseDebtCardProps) {
  const { t } = useV2Translation();
  const tr = (key: string, params?: Record<string, string>) =>
    t(`v2.garageCaseVouchers.debtLines.${key}`, params);
  const manualLabel = tr(
    nonDebt
      ? "nonDebt"
      : table.voucherType === "RECEIPT"
        ? "advanceReceipt"
        : "advancePayment",
  );
  const content = loading ? (
    <V2Skeleton className="h-16 w-full" />
  ) : table.lines.length ? (
    <GarageVoucherDebtLineTable {...table} />
  ) : (
    <div className="grid grid-cols-1 items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,1fr)_9rem]">
      <div className="flex min-w-0 flex-col">
        <V2Text>{manualLabel}</V2Text>
        <V2Text
          variant="caption"
          color={loadError ? "destructive" : "muted"}
          role={loadError ? "alert" : undefined}
        >
          {tr(
            loadError
              ? "loadError"
              : nonDebt
                ? "nonDebtHint"
                : garageVoucherNoDebtHintKey(
                    table.voucherType,
                    item.caseStatus,
                  ),
            { status: item.caseStatusName ?? "" },
          )}
          {loadError && onRetry && (
            <V2Button variant="link" size="xs" onClick={onRetry}>
              {tr("retry")}
            </V2Button>
          )}
        </V2Text>
      </div>
      <V2MoneyInput
        aria-label={manualLabel}
        value={item.amount}
        onValueChange={onManualAmountChange}
        hideWords
        disabled={table.disabled}
        className="text-right"
      />
    </div>
  );
  return (
    <div
      className="flex flex-col gap-2 rounded-md border border-border p-2"
      data-testid={`garage-voucher-case-split-row-${index}`}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">{casePicker}</div>
        <V2Button
          variant="ghost"
          size="sm"
          aria-label={t("v2.garageCaseVouchers.split.remove")}
          onClick={onRemove}
          disabled={table.disabled}
        >
          <V2Icon icon={Trash} size={14} />
        </V2Button>
      </div>
      {item.caseId && (
        // Có bảng khoản thì "Khác của phiếu này" là dòng cuối của bảng: không chừa khoảng trống ở giữa.
        <div className={cn("flex flex-col", !table.lines.length && "gap-2")}>
          {content}
          {!loading && onOtherToggle && onOtherChange && (
            <GarageVoucherCaseOtherRow
              value={item.other}
              onToggle={onOtherToggle}
              onChange={onOtherChange}
              noteError={otherNoteError}
              disabled={table.disabled}
            />
          )}
        </div>
      )}
    </div>
  );
}
