import * as React from "react";
import type { DebtExcessCaseRow, DebtExcessKind } from "@/v2/core/debts";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../debtsGarage.locale";
import {
  DEBT_EXCESS_PAGE_SIZE,
  useDebtExcessDrawer,
} from "./DebtExcessDrawer.hook";

export interface DebtExcessDrawerProps {
  kind: DebtExcessKind;
  onClose: () => void;
}

/** Drawer phiếu thu dư, chi dư hoặc chi vượt phần NCC (mở từ thẻ ở tab Tổng quan). */
export const DebtExcessDrawer: React.FC<DebtExcessDrawerProps> = ({
  kind,
  onClose,
}) => {
  const ctl = useDebtExcessDrawer(kind);
  const { t, summary } = ctl;
  const k = (key: string) => t(`v2.debtsGarage.excessDrawer.${key}`);
  const amount = (v?: number) => (v === undefined ? "—" : formatAmount(v));
  const stats = [
    [k("excess"), amount(summary?.excessAmount)],
    [k(`total.${kind}`), amount(summary?.totalAmount)],
    [k(`paid.${kind}`), amount(summary?.paidAmount)],
    [k("count"), String(summary?.caseCount ?? "—")],
  ];

  return (
    <V2StandardDrawer
      id={`debts-garage-excess-${kind}`}
      open
      onClose={onClose}
      title={t(`v2.debts.excess.kinds.${kind}`)}
      size={V2DrawerSize.XL}
    >
      <div className="flex flex-col gap-3" data-testid="debt-excess-drawer">
        <dl className="grid grid-cols-2 gap-2 rounded-lg border border-border p-3 sm:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-fg">{label}</dt>
              <dd className="text-sm font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <V2Text as="p" variant="caption" className="text-muted-fg">
          {k(kind === "supplier-excess" ? "supplierNote" : "note")}
        </V2Text>
        {ctl.isError && (
          <V2Text as="p" role="alert" color="destructive">
            {t("v2.debtsGarage.errors.load")}
          </V2Text>
        )}
        <V2StandardTable<DebtExcessCaseRow>
          tableId="debts-garage-excess-cases"
          mode="server"
          columns={ctl.columns}
          items={ctl.items}
          total={ctl.total}
          loading={ctl.loading}
          getRowKey={(row) => row.id}
          initialQuery={{ pageSize: DEBT_EXCESS_PAGE_SIZE }}
          onQueryChange={ctl.setQuery}
          enableColumnVisibility={false}
          emptyLabel={t("v2.debts.empty")}
          toolbar={{ search: { placeholder: k("searchPlaceholder") } }}
        />
      </div>
    </V2StandardDrawer>
  );
};
