import * as React from "react";
import { DrawerRow, DrawerSection } from "@/shared/components/DrawerModal";
import { V2Badge, V2Skeleton, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { StockLedgerKpiCards } from "./StockLedgerKpiCards";
import type { CostingMethod, StockLedgerTotals } from "./stockLedgerCalculator";

export interface StockLedgerItemInfo {
  itemCode?: string;
  itemName?: string;
  unit?: string;
  avgCost?: number;
  qtyOnHand?: number;
  [key: string]: any;
}

export interface StockLedgerItemInfoPanelProps {
  item: StockLedgerItemInfo;
  totals: StockLedgerTotals;
  costingMethod: CostingMethod;
  isLoading?: boolean;
  /** Thẻ có dòng điều chuyển: hiện thêm số điều chuyển thuần */
  hasTransfers?: boolean;
}

const num = (val: number) => Number(val ?? 0).toLocaleString("vi-VN");
const signed = (val: number) => (val > 0 ? `+${num(val)}` : num(val));
const money = (val: number) =>
  val ? `${Number(val).toLocaleString("vi-VN")} ₫` : "0 ₫";

export function StockLedgerItemInfoPanel({
  item,
  totals,
  costingMethod,
  isLoading,
  hasTransfers = false,
}: StockLedgerItemInfoPanelProps) {
  const { t } = useV2Translation();

  const currentUnitCost =
    totals.finalBalanceQty > 0
      ? totals.finalBalanceValue / totals.finalBalanceQty
      : (item.avgCost ?? 0);

  return (
    <div className="flex flex-col gap-4">
      <DrawerSection
        title={t(
          "v2.inventoryMovements.ledger.itemInfoTitle",
          "Thông tin phụ tùng",
        )}
      >
        <div className="space-y-2.5">
          <DrawerRow
            label={t("v2.inventoryMovements.ledger.itemCode", "Mã phụ tùng")}
            value={
              <V2Text
                as="span"
                variant="body-sm"
                className="font-semibold font-mono"
              >
                {item.itemCode}
              </V2Text>
            }
          />
          <DrawerRow
            label={t("v2.inventoryMovements.ledger.unit", "Đơn vị tính")}
            value={
              <V2Text as="span" variant="body-sm">
                {item.unit || "—"}
              </V2Text>
            }
          />
          <DrawerRow
            label={t("v2.inventoryMovements.ledger.itemName", "Tên phụ tùng")}
            value={
              <V2Text as="span" variant="body-sm" className="font-medium">
                {item.itemName}
              </V2Text>
            }
          />
        </div>

        <StockLedgerKpiCards totals={totals} isLoading={isLoading} />

        {/* Thông tin Giá trị kho & Phương pháp */}
        <div className="mt-4 pt-3.5 border-t border-border/40 space-y-2">
          {!isLoading && hasTransfers && (
            <DrawerRow
              label={t(
                "v2.inventoryMovements.ledger.totalTransfer",
                "Điều chuyển (đến trừ đi)",
              )}
              value={
                <V2Text
                  as="span"
                  className="text-sm font-semibold tabular-nums"
                  data-testid="stock-ledger-transfer-total"
                >
                  {signed(totals.totalTransferQty)}
                </V2Text>
              }
            />
          )}
          <DrawerRow
            label={t(
              "v2.inventoryMovements.ledger.balanceValue",
              "Giá vốn tồn kho",
            )}
            value={
              isLoading ? (
                <V2Skeleton className="h-4 w-20 ml-auto" />
              ) : (
                <V2Text
                  as="span"
                  className="font-bold text-sm text-foreground tabular-nums"
                >
                  {money(totals.finalBalanceValue)}
                </V2Text>
              )
            }
          />
          <DrawerRow
            label={t(
              "v2.inventoryMovements.ledger.currentAvgCost",
              "Đơn giá vốn",
            )}
            value={
              isLoading ? (
                <V2Skeleton className="h-4 w-16 ml-auto" />
              ) : (
                <V2Text
                  as="span"
                  className="font-mono text-xs font-semibold tabular-nums text-muted-foreground"
                >
                  {money(currentUnitCost)}
                </V2Text>
              )
            }
          />
          <DrawerRow
            label={t("v2.inventoryMovements.ledger.method", "Phương pháp")}
            value={
              <V2Badge variant="outline" className="text-[10px] font-semibold">
                {costingMethod === "FIFO" ? "FIFO" : "Bình quân gia quyền"}
              </V2Badge>
            }
          />
        </div>
      </DrawerSection>
    </div>
  );
}
