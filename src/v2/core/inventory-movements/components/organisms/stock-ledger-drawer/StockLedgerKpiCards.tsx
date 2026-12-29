import { V2Skeleton, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { StockLedgerTotals } from "./stockLedgerCalculator";

export interface StockLedgerKpiCardsProps {
  totals: StockLedgerTotals;
  isLoading?: boolean;
}

/** Ba thẻ Tổng nhập, Tổng xuất, Tồn cuối. Tổng nhập và tổng xuất không gồm hàng điều chuyển. */
export function StockLedgerKpiCards({
  totals,
  isLoading,
}: StockLedgerKpiCardsProps) {
  const { t } = useV2Translation();
  const cards = [
    {
      key: "in",
      label: t("v2.inventoryMovements.ledger.totalIn", "Tổng Nhập"),
      value: totals.totalInQty,
      box: "bg-warn-bg border-border",
      labelClass: "text-warn-fg",
      valueClass: "text-warn-fg text-base",
    },
    {
      key: "out",
      label: t("v2.inventoryMovements.ledger.totalOut", "Tổng Xuất"),
      value: totals.totalOutQty,
      box: "bg-up-bg border-border",
      labelClass: "text-up-fg",
      valueClass: "text-up-fg text-base",
    },
    {
      key: "balance",
      label: t("v2.inventoryMovements.ledger.finalBalance", "Tồn Cuối"),
      value: totals.finalBalanceQty,
      box: "bg-muted border-border",
      labelClass: "text-muted-fg",
      valueClass: "text-foreground text-lg",
    },
  ];

  return (
    <div className="mt-5 grid grid-cols-3 gap-2 text-center">
      {cards.map((card) => (
        <div
          key={card.key}
          data-testid={`stock-ledger-kpi-${card.key}`}
          className={cn(
            "flex flex-col items-center justify-center rounded-md border p-2.5",
            card.box,
          )}
        >
          <V2Text
            as="span"
            className={cn(
              "mb-1 text-[10px] font-semibold uppercase tracking-wider",
              card.labelClass,
            )}
          >
            {card.label}
          </V2Text>
          {isLoading ? (
            <V2Skeleton className="my-0.5 h-5 w-12" />
          ) : (
            <V2Text
              as="span"
              className={cn("font-bold tabular-nums", card.valueClass)}
            >
              {Number(card.value ?? 0).toLocaleString("vi-VN")}
            </V2Text>
          )}
        </div>
      ))}
    </div>
  );
}
