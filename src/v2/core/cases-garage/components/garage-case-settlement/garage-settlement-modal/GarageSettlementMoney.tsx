import type * as React from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import {
  V2RadioCardGroup,
  V2RadioCardLayout,
} from "@/v2/shared/components/molecules/v2-radio-card-group";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import type { GarageSettlementLine } from "../garageCaseSettlement.type";
import {
  type GarageSettlementDraft,
  type GarageSettlementSource,
  sourceKey,
} from "../garageSettlementDraft.helper";

const KEY = "v2.garageCaseSettlement.modal";

export interface GarageSettlementMoneyProps {
  line: GarageSettlementLine;
  draft: GarageSettlementDraft;
  sources: GarageSettlementSource[];
  disabled: boolean;
  /** Danh sách sao kê; chỉ hiện khi nguồn tiền cần dòng sao kê. */
  statements: React.ReactNode;
  onSourceChange: (source: GarageSettlementSource) => void;
  onChange: (patch: Partial<GarageSettlementDraft>) => void;
}

/** Phần "Tiền về từ đâu?": nguồn tiền, dòng sao kê, số tiền và ngày. */
export function GarageSettlementMoney({
  line,
  draft,
  sources,
  disabled,
  statements,
  onSourceChange,
  onChange,
}: GarageSettlementMoneyProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const { source } = draft;
  const label = (item: GarageSettlementSource) =>
    item.kind === "VOUCHER"
      ? k("source.VOUCHER", { code: item.voucher.code })
      : item.kind === "NONE"
        ? k(`source.NONE.${line.direction}`)
        : k(`source.${item.kind}`);
  const pays = source.kind === "STATEMENT" || source.kind === "CASH";
  const title =
    source.kind === "VOUCHER"
      ? k("voucherTitle", {
          code: source.voucher.code,
          amount: money(source.voucher.voucherAmount),
        })
      : k(`sourceTitle.${line.direction}`);

  return (
    <V2Stack gap="xs">
      <V2Text variant="body-sm" weight="semibold">
        {title}
      </V2Text>
      {sources.length > 1 && (
        <V2RadioCardGroup
          name="settlement-source"
          ariaLabel={k(`sourceTitle.${line.direction}`)}
          layout={V2RadioCardLayout.INLINE}
          options={sources.map((item) => ({
            value: sourceKey(item),
            label: label(item),
            disabled,
          }))}
          value={sourceKey(source)}
          onValueChange={(key) =>
            onSourceChange(sources.find((s) => sourceKey(s) === key)!)
          }
        />
      )}
      {(source.kind === "STATEMENT" || source.kind === "VOUCHER") && statements}
      {pays && (
        <div className="grid gap-3 md:grid-cols-2">
          <V2Stack gap="xs">
            <V2Text variant="label">{k(`amount.${line.direction}`)}</V2Text>
            <V2MoneyInput
              hideWords
              decimals={2}
              value={draft.amount}
              disabled={disabled}
              aria-label={k(`amount.${line.direction}`)}
              onValueChange={(amount) => onChange({ amount })}
            />
          </V2Stack>
          {source.kind === "CASH" && (
            <V2Stack gap="xs">
              <V2Text variant="label">{k(`date.${line.direction}`)}</V2Text>
              <V2DatePicker
                value={draft.transDate}
                disabled={disabled}
                aria-label={k(`date.${line.direction}`)}
                onValueChange={(transDate) => onChange({ transDate })}
              />
            </V2Stack>
          )}
        </div>
      )}
    </V2Stack>
  );
}
