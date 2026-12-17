import * as React from "react";
import type {
  DebtGroupBy,
  DebtHorizon,
  DebtHorizonCaseRow,
} from "@/v2/core/debts";
import {
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../debtsGarage.locale";
import {
  DEBT_HORIZON_PAGE_SIZE,
  useDebtHorizonDrawer,
} from "./DebtHorizonDrawer.hook";

export interface DebtHorizonDrawerProps {
  horizon: DebtHorizon | null;
  groupBy: DebtGroupBy;
  onClose: () => void;
}

/** Drawer danh sách phiếu còn phải thu của một mốc tuổi nợ (mở từ thẻ mốc ở tab Tổng quan). */
export const DebtHorizonDrawer: React.FC<DebtHorizonDrawerProps> = ({
  horizon,
  groupBy,
  onClose,
}) => {
  const ctl = useDebtHorizonDrawer(horizon, groupBy);
  const { t, summary } = ctl;
  const k = (key: string) => t(`v2.debtsGarage.horizonDrawer.${key}`);
  const stats = [
    [k("remaining"), formatAmount(summary?.receivableAmount ?? 0)],
    [k("received"), formatAmount(summary?.receivedAmount ?? 0)],
    [k("count"), String(summary?.receivableCount ?? 0)],
  ];

  return (
    <V2StandardDrawer
      id={`debts-garage-horizon-${horizon ?? "none"}`}
      open={!!horizon}
      onClose={onClose}
      title={t("v2.debtsGarage.horizonDrawer.title", {
        defaultValue: "Phải thu: {{horizon}}",
        horizon: horizon ? t(`v2.debts.horizons.${horizon}`, horizon) : "",
      })}
      size={V2DrawerSize.XL}
    >
      <div className="flex flex-col gap-3" data-testid="debt-horizon-drawer">
        <dl className="grid grid-cols-3 gap-2 rounded-lg border border-border p-3">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-fg">{label}</dt>
              <dd className="text-sm font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <V2StandardTable<DebtHorizonCaseRow>
          tableId="debts-garage-horizon-cases"
          mode="server"
          columns={ctl.columns}
          items={ctl.items}
          total={ctl.total}
          loading={ctl.loading}
          getRowKey={(row) => row.id}
          initialQuery={{ pageSize: DEBT_HORIZON_PAGE_SIZE }}
          onQueryChange={ctl.setQuery}
          enableColumnVisibility={false}
          emptyLabel={t("v2.debts.empty")}
          toolbar={{ search: {} }}
        />
      </div>
    </V2StandardDrawer>
  );
};
