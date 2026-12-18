import * as React from "react";
import type { FlowBalance } from "@/v2/shared/api/flowResult";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  V2FlowBalancesColumn,
  V2FlowBalancesProps,
} from "./V2FlowBalances.type";

const NUMBER_COLUMNS = ["total", "used", "adding", "remaining"] as const;
/** Màn hẹp: số quyết định đứng trước, phần còn lại cuộn ngang để xem. */
const MOBILE_NUMBER_COLUMNS = ["adding", "remaining", "total", "used"] as const;

/** Bảng số dư của các chứng từ bị lệnh flow tác động: tổng, đã dùng, lần này, còn lại. Rỗng thì không hiện gì. */
export const V2FlowBalances: React.FC<V2FlowBalancesProps> = ({
  balances,
  unit = "amount",
  labels,
  typeLabels,
  maxHeight = "40vh",
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  if (balances.length === 0) return null;

  const label = (id: V2FlowBalancesColumn): string =>
    labels?.[id] ?? t(`v2.flowResult.balances.${id}`);
  const format = unit === "amount" ? formatAmount : formatNumber;

  const columns: V2DrawerLinesColumn[] = [
    {
      id: "document",
      header: label("document"),
      grow: true,
      minWidth: isMobile ? 110 : 140,
      wrap: true,
    },
    ...(isMobile ? MOBILE_NUMBER_COLUMNS : NUMBER_COLUMNS).map((id) => ({
      id,
      header: label(id),
      headerTitle: label(id),
      width: isMobile ? 110 : 120,
      align: "right" as const,
    })),
  ];

  const renderCell = (column: V2DrawerLinesColumn, row: FlowBalance) => {
    if (column.id === "document") {
      const type = typeLabels?.[row.ref.type];
      return (
        <>
          <V2Text variant="body-sm" className="font-medium">
            {row.ref.code ?? t("v2.flowResult.balances.noCode")}
          </V2Text>
          {type && <V2Text variant="caption">{type}</V2Text>}
        </>
      );
    }
    const id = column.id as (typeof NUMBER_COLUMNS)[number];
    const value = row[id];
    const over = id === "remaining" && value < 0;
    const text = over
      ? t("v2.flowResult.balances.over", { amount: format(-value) })
      : `${id === "adding" && value > 0 ? "+" : ""}${format(value)}`;
    return (
      <V2Text
        as="span"
        variant="body-sm"
        title={text}
        className={
          over ? "font-semibold tabular-nums text-destructive" : "tabular-nums"
        }
      >
        {text}
      </V2Text>
    );
  };

  return (
    <V2DrawerLinesTable<FlowBalance>
      ariaLabel={t("v2.flowResult.balances.title")}
      columns={columns}
      rows={balances}
      getRowKey={({ ref }, index) => `${ref.type}:${ref.id}:${index}`}
      renderCell={renderCell}
      maxHeight={maxHeight}
    />
  );
};
V2FlowBalances.displayName = "V2FlowBalances";
