import * as React from "react";
import { debtNetToneText } from "@/v2/core/debts";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import {
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../debtsGarage.locale";
import { DebtVoucherCreateModal } from "../debt-voucher-modal";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";
import {
  useDebtGroupDrawer,
  type DebtGroupDrawerTab,
} from "./DebtGroupDrawer.hook";
import { buildDebtGroupDrawerTabs } from "./DebtGroupDrawer.tabs";

export interface DebtGroupDrawerProps {
  group: SelectedDebtGroup | null;
  onClose: () => void;
}

/** Drawer xe (hoặc khách, đối tượng): thẻ phải thu / phải trả / chênh lệch, bảng phiếu hai chiều, bên liên quan. */
export const DebtGroupDrawer: React.FC<DebtGroupDrawerProps> = ({
  group,
  onClose,
}) => {
  const s = useDebtGroupDrawer(group);
  const { t, totals } = s;
  const card = (label: string, value: number, tone?: string) => (
    <V2StatCard
      label={label}
      loading={s.loading}
      value={
        <V2Text as="span" className={tone}>
          {formatAmount(value)}
        </V2Text>
      }
    />
  );

  const header = (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      data-testid="debt-group-drawer"
    >
      {card(t("v2.debts.kpi.remainingReceivable"), totals.receivable)}
      {card(t("v2.debts.kpi.remainingPayable"), totals.payable)}
      {card(
        t("v2.debts.kpi.netBalance"),
        totals.net,
        debtNetToneText(totals.net),
      )}
      {s.isError && (
        <V2Text
          as="p"
          role="alert"
          color="destructive"
          className="sm:col-span-3"
        >
          {t("v2.debtsGarage.errors.load")}
        </V2Text>
      )}
    </div>
  );

  return (
    <>
      <V2StandardDrawer
        id={`debts-garage-group-${group?.groupKey ?? "none"}`}
        open={!!group}
        onClose={onClose}
        title={group?.label || group?.groupKey || ""}
        subtitle={group ? t(`v2.debts.groupBy.${group.groupBy}`) : undefined}
        size={V2DrawerSize.XL}
        activeTabKey={s.tab}
        onTabChange={(key) => s.setTab(key as DebtGroupDrawerTab)}
        tabs={buildDebtGroupDrawerTabs(s, header)}
      />
      {s.voucher && (
        <DebtVoucherCreateModal
          caseId={s.voucher.caseId}
          context={s.voucher.context}
          onClose={() => s.setVoucher(null)}
        />
      )}
    </>
  );
};
