import type * as React from "react";
import { Trash } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import {
  isCaseSplitOverBalance,
  type GarageVoucherCaseSplitItem,
} from "../garageVoucherCaseSplit.rule";

export interface GarageVoucherCaseSplitRowProps {
  item: GarageVoucherCaseSplitItem;
  index: number;
  /** Ô chọn phiếu DV do module cấp. */
  casePicker: React.ReactNode;
  onAmountChange: (amount: number | null) => void;
  onRemove: () => void;
  disabled?: boolean;
}

/** Một dòng chia: phiếu DV, số tiền sửa tay, doanh thu và còn nợ để tham khảo. */
export function GarageVoucherCaseSplitRow({
  item,
  index,
  casePicker,
  onAmountChange,
  onRemove,
  disabled,
}: GarageVoucherCaseSplitRowProps) {
  const { t } = useV2Translation();
  const tr = (key: string, params?: Record<string, string>) =>
    t(`v2.garageCaseVouchers.split.${key}`, params);
  const over = isCaseSplitOverBalance(item);
  const facts = [
    item.revenue != null
      ? tr("revenue", { value: formatGarageMoney(item.revenue) })
      : null,
    item.balance != null
      ? tr("balance", { value: formatGarageMoney(item.balance) })
      : null,
  ].filter(Boolean);

  return (
    <div
      className="grid grid-cols-1 gap-2 rounded-md border border-border p-2 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-start"
      data-testid={`garage-voucher-case-split-row-${index}`}
    >
      <div className="min-w-0">{casePicker}</div>
      <div className="flex flex-col gap-1">
        <V2NumberInput
          aria-label={tr("amount")}
          value={item.amount}
          onValueChange={onAmountChange}
          min={0}
          disabled={disabled}
          className={over ? "border-warning" : undefined}
        />
        {facts.length > 0 && (
          <V2Text variant="caption" color="muted">
            {facts.join(" · ")}
          </V2Text>
        )}
        {over && (
          <V2Text variant="caption" color="warning" role="status">
            {tr("overBalance")}
          </V2Text>
        )}
      </div>
      <V2Button
        variant="ghost"
        size="sm"
        aria-label={tr("remove")}
        onClick={onRemove}
        disabled={disabled}
        className="justify-self-end"
      >
        <V2Icon icon={Trash} size={14} />
      </V2Button>
    </div>
  );
}
