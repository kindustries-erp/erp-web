import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../garage-case-quote";
import type { GarageInvoiceBalance } from "./garageCaseInvoiceLines.helper";
import "./garageCaseInvoiceLines.locale";

const signed = (value: number) =>
  value > 0 ? `+${formatQuoteNumber(value)}` : formatQuoteNumber(value);

/** Thanh tổng: Tổng hóa đơn / Tổng phiếu / Chênh lệch (đỏ khi lệch, xanh khi khớp). */
export function GarageCaseInvoiceBalanceBar({
  balance,
}: {
  balance: GarageInvoiceBalance;
}) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.${key}`, fallback);
  const tone = balance.matched ? "text-success" : "text-destructive";
  const item = (label: string, value: string, className?: string) => (
    <V2Stack gap="none" className="min-w-[8rem]">
      <V2Text variant="caption" className="text-muted-foreground">
        {label}
      </V2Text>
      <V2Text variant="body-sm" weight="semibold" className={className}>
        {value}
      </V2Text>
    </V2Stack>
  );
  return (
    <V2Stack
      gap="md"
      className="flex-row flex-wrap items-end rounded-md border border-border px-3 py-2"
      data-testid="garage-case-invoice-balance"
      data-matched={balance.matched}
    >
      {item(
        k("invoiceTotal", "Tổng hóa đơn"),
        formatQuoteNumber(balance.total),
      )}
      {item(k("caseTotal", "Tổng phiếu"), formatQuoteNumber(balance.caseTotal))}
      {item(k("difference", "Chênh lệch"), signed(balance.difference), tone)}
      <V2Text variant="caption" weight="semibold" className={tone}>
        {balance.matched
          ? k("matched", "Khớp tổng phiếu")
          : k("mismatched", "Lệch tổng phiếu")}
      </V2Text>
    </V2Stack>
  );
}
