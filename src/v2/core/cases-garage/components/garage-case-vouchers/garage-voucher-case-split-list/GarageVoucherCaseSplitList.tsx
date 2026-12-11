import type * as React from "react";
import { Plus } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2_TONE_TEXT_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import {
  GARAGE_VOUCHER_MAX_CASE_SPLITS,
  applyEvenSplit,
  applyRevenueSplit,
  canSplitByRevenue,
  remainingCaseSplit,
  sumCaseSplits,
  type GarageVoucherCaseSplitItem,
} from "../garageVoucherCaseSplit.rule";
import type { GarageVoucherType } from "../garageCaseVoucherDraft.helper";
import { GarageVoucherCaseSplitRow } from "./GarageVoucherCaseSplitRow";

export interface GarageVoucherCaseSplitListProps {
  /** Số tiền phiếu. */
  total: number | null;
  items: GarageVoucherCaseSplitItem[];
  onChange: (items: GarageVoucherCaseSplitItem[]) => void;
  /** Ô chọn phiếu DV của từng dòng (module cấp, cập nhật dòng qua `onChange`). */
  renderCasePicker: (
    item: GarageVoucherCaseSplitItem,
    index: number,
  ) => React.ReactNode;
  /** Loại phiếu đang lập, để khối công nợ từng phiếu DV làm nổi đúng dòng. */
  voucherType: GarageVoucherType;
  disabled?: boolean;
  /** Lỗi khi bấm lưu (đã dịch), hiện dưới danh sách. */
  error?: string | null;
  "data-testid"?: string;
}

let nextKey = 0;
const newKey = () => `split-${Date.now()}-${nextKey++}`;

/** Danh sách phiếu DV mà phiếu thu/chi cấn trừ, mỗi phiếu DV một số tiền; có nút chia đều và theo doanh thu. */
export function GarageVoucherCaseSplitList({
  total,
  items,
  onChange,
  renderCasePicker,
  voucherType,
  disabled,
  error,
  "data-testid": testId = "garage-voucher-case-split-list",
}: GarageVoucherCaseSplitListProps) {
  const { t } = useV2Translation();
  const tr = (key: string, params?: Record<string, string>) =>
    t(`v2.garageCaseVouchers.split.${key}`, params);
  const allocated = sumCaseSplits(items);
  const over = items.length > 0 && allocated > (total ?? 0);
  const under =
    items.length > 0 && (total ?? 0) > 0 && allocated < (total ?? 0);
  const remaining = Math.max(0, (total ?? 0) - allocated);
  const canQuickSplit = items.length >= 2 && !!total && total > 0;
  const revenueOk = canSplitByRevenue(items.map((i) => i.revenue));

  const patch = (index: number, change: Partial<GarageVoucherCaseSplitItem>) =>
    onChange(items.map((it, i) => (i === index ? { ...it, ...change } : it)));
  const add = () =>
    onChange([
      ...items,
      {
        key: newKey(),
        caseId: null,
        amount: remainingCaseSplit(total, items) || null,
      },
    ]);

  return (
    <div className="flex flex-col gap-2" data-testid={testId}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Text variant="label">{tr("title")}</V2Text>
        {canQuickSplit && (
          <div className="flex flex-wrap gap-1">
            <V2Button
              variant="outline"
              size="xs"
              disabled={disabled}
              onClick={() => onChange(applyEvenSplit(items, total ?? 0))}
            >
              {tr("splitEvenly")}
            </V2Button>
            <V2Tooltip content={tr("revenueDisabled")} disabled={revenueOk}>
              <span>
                <V2Button
                  variant="outline"
                  size="xs"
                  disabled={disabled || !revenueOk}
                  onClick={() => onChange(applyRevenueSplit(items, total ?? 0))}
                >
                  {tr("splitByRevenue")}
                </V2Button>
              </span>
            </V2Tooltip>
          </div>
        )}
      </div>

      {items.length === 0 && (
        <V2Text variant="caption" color="muted">
          {tr("empty")}
        </V2Text>
      )}
      {items.map((item, index) => (
        <GarageVoucherCaseSplitRow
          key={item.key}
          item={item}
          index={index}
          casePicker={renderCasePicker(item, index)}
          onAmountChange={(amount) => patch(index, { amount })}
          onRemove={() => onChange(items.filter((_, i) => i !== index))}
          disabled={disabled}
          voucherType={voucherType}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Button
          variant="ghost"
          size="xs"
          onClick={add}
          disabled={disabled || items.length >= GARAGE_VOUCHER_MAX_CASE_SPLITS}
          leftIcon={<V2Icon icon={Plus} size={12} />}
        >
          {tr("add")}
        </V2Button>
        {items.length > 0 && (
          <V2Text
            variant="caption"
            color={over ? "destructive" : "muted"}
            role={over ? "alert" : undefined}
            data-testid={`${testId}-total`}
            className={under ? V2_TONE_TEXT_CLASS[V2Tone.WARNING] : undefined}
          >
            {tr("allocated", {
              allocated: formatGarageMoney(allocated),
              total: formatGarageMoney(total ?? 0),
            })}
            {over ? ` · ${tr("overTotal")}` : ""}
            {under
              ? ` · ${tr("underTotalHint", { remaining: formatGarageMoney(remaining) })}`
              : ""}
          </V2Text>
        )}
      </div>
      {error && (
        <V2Text variant="caption" color="destructive" role="alert">
          {error}
        </V2Text>
      )}
    </div>
  );
}
