import { Checkbox } from "@/v2/shared/ui/checkbox";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import type { GarageVoucherType } from "../garageCaseVoucherDraft.helper";
import { GARAGE_DEBT_ROW_CLASS as ROW } from "./garageVoucherDebtRow.class";
import {
  debtLineLock,
  debtPickKey,
  debtPickExcess,
  isDebtPickBlocked,
  GarageVoucherDebtLock,
  type GarageVoucherDebtLine,
  type GarageVoucherDebtPick,
} from "../garageVoucherDebtLine.rule";

const MONEY = "flex items-baseline gap-1 sm:justify-end tabular-nums";

export interface GarageVoucherDebtLineTableProps {
  voucherType: GarageVoucherType;
  lines: GarageVoucherDebtLine[];
  picks: GarageVoucherDebtPick[];
  /** Mọi khoản đã chọn trong phiếu thu chi, để khóa hoa hồng khi có nhiều phiếu dịch vụ. */
  allPicks: GarageVoucherDebtPick[];
  onToggle: (line: GarageVoucherDebtLine) => void;
  onAmountChange: (line: GarageVoucherDebtLine, amount: number | null) => void;
  disabled?: boolean;
}

/** Bảng khoản phải thu, phải trả của một phiếu dịch vụ: tick khoản và nhập số tiền thu, chi lần này. */
export function GarageVoucherDebtLineTable({
  voucherType,
  lines,
  picks,
  allPicks,
  onToggle,
  onAmountChange,
  disabled,
}: GarageVoucherDebtLineTableProps) {
  const { t } = useV2Translation();
  const tr = (key: string, params?: Record<string, string>) =>
    t(`v2.garageCaseVouchers.debtLines.${key}`, params);
  const receipt = voucherType === "RECEIPT";
  const heads = [
    tr(receipt ? "originalReceipt" : "originalPayment"),
    tr("balance"),
    tr(receipt ? "nowReceipt" : "nowPayment"),
  ];
  const nameOf = (line: GarageVoucherDebtLine) => {
    const party = tr(
      `party.${line.partyType === "SUPPLIER" && !line.partyKey ? "STOCK" : line.partyType}`,
    );
    if (line.partyType !== "SUPPLIER" || !line.partyKey) return party;
    return line.partyName ?? line.partyCode ?? party;
  };
  const byKey = new Map(picks.map((p) => [debtPickKey(p), p]));

  return (
    <div className="flex flex-col" data-testid="garage-voucher-debt-lines">
      <div className={cn(ROW, "hidden border-b border-border sm:grid")}>
        <V2Text variant="caption" color="muted" className="pl-6">
          {tr("item")}
        </V2Text>
        {heads.map((head) => (
          <V2Text
            key={head}
            variant="caption"
            color="muted"
            className="text-right"
          >
            {head}
          </V2Text>
        ))}
      </div>
      {lines.map((line) => {
        const key = debtPickKey(line);
        const pick = byKey.get(key);
        const lock = debtLineLock(line, allPicks, !!pick);
        const name = nameOf(line);
        const excess = pick ? debtPickExcess(pick, lines) : 0;
        const blocked = !!pick && isDebtPickBlocked(pick, lines);
        const settled = line.balance <= 0;
        const color = lock || (settled && !pick) ? "muted" : "default";
        return (
          <div
            key={key}
            className={cn(ROW, "border-b border-border last:border-b-0")}
            data-testid={`garage-voucher-debt-line-${key}`}
          >
            <V2Text
              as="label"
              className="col-span-2 flex min-w-0 cursor-pointer items-center gap-2 sm:col-span-1"
            >
              <Checkbox
                aria-label={name}
                checked={!!pick}
                disabled={disabled || !!lock}
                onCheckedChange={() => onToggle(line)}
              />
              <V2Text color={color} truncate title={name}>
                {name}
              </V2Text>
            </V2Text>
            {[line.originalAmount, line.balance].map((value, i) => (
              <div key={heads[i]} className={MONEY}>
                <V2Text variant="caption" color="muted" className="sm:hidden">
                  {heads[i]}:
                </V2Text>
                <V2Text color={color}>{formatGarageMoney(value)}</V2Text>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1 sm:text-right">
              {pick ? (
                <V2MoneyInput
                  aria-label={tr("amountFor", { name })}
                  value={pick.amount}
                  onValueChange={(amount) => onAmountChange(line, amount)}
                  hideWords
                  disabled={disabled}
                  aria-invalid={blocked || undefined}
                  className={cn("text-right", blocked && "border-destructive")}
                />
              ) : (
                (lock || settled) && (
                  <V2Text variant="caption" color="muted">
                    {tr(`lock.${lock ?? GarageVoucherDebtLock.SETTLED}`)}
                  </V2Text>
                )
              )}
            </div>
            {excess > 0 && (
              <V2Text
                variant="caption"
                color={blocked ? "destructive" : "warning"}
                role={blocked ? "alert" : "status"}
                className="col-span-full sm:text-right"
              >
                {tr(
                  blocked
                    ? "overBlocked"
                    : receipt
                      ? "overReceipt"
                      : "overPayment",
                  { amount: formatGarageMoney(excess) },
                )}
              </V2Text>
            )}
          </div>
        );
      })}
    </div>
  );
}
