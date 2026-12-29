import * as React from "react";
import { MessageCircleQuestion } from "lucide-react";
import { debtNetToneText } from "@/v2/core/debts";
import { V2Button } from "@/v2/shared/components/atoms";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import {
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import "../../debtsGarage.locale";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";
import {
  useDebtGroupDrawer,
  type DebtGroupDrawerTab,
} from "./DebtGroupDrawer.hook";
import { buildDebtGroupDrawerTabs } from "./DebtGroupDrawer.tabs";

export interface DebtGroupDrawerProps {
  group: SelectedDebtGroup | null;
  onClose: () => void;
  /** Mở drawer phiếu thu chi (trang đóng drawer nhóm khi nhận) */
  onOpenVoucher: (state: GarageCashflowDrawerState) => void;
  /** Hỏi chat vì sao xe này còn nợ (gửi biển số). Bỏ trống thì ẩn nút; nút chỉ hiện khi xem theo xe. */
  onAskWhyOwed?: (question: string) => void;
}

/**
 * Drawer xe (hoặc khách, đối tượng): thẻ phải thu / phải trả / chênh lệch, bảng phiếu hai chiều, bên liên quan.
 * Drawer tháng: chỉ phải thu, thẻ tổng / đã thu / còn phải thu và các phiếu chưa thanh toán.
 */
export const DebtGroupDrawer: React.FC<DebtGroupDrawerProps> = ({
  group,
  onClose,
  onOpenVoucher,
  onAskWhyOwed,
}) => {
  const s = useDebtGroupDrawer(group, onOpenVoucher);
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

  // Chat chỉ nhận biển số: chỉ hỏi được khi xem theo xe và nhóm có biển số (không phải nhóm `case:<id>`).
  const askQuestion =
    group?.groupBy === "vehicle" && !group.groupKey.startsWith("case:")
      ? group.groupKey
      : null;

  const header = (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      data-testid="debt-group-drawer"
    >
      {s.isMonth ? (
        <>
          {card(t("v2.debts.fields.receivableTotal"), totals.billed)}
          {card(t("v2.debts.fields.received"), totals.received)}
          {card(t("v2.debts.kpi.remainingReceivable"), totals.receivable)}
        </>
      ) : (
        <>
          {card(t("v2.debts.kpi.remainingReceivable"), totals.receivable)}
          {card(t("v2.debts.kpi.remainingPayable"), totals.payable)}
          {card(
            t("v2.debts.kpi.netBalance"),
            totals.net,
            debtNetToneText(totals.net),
          )}
        </>
      )}
      {askQuestion && onAskWhyOwed && totals.receivable > 0 && (
        <V2Button
          variant="outline"
          size="sm"
          data-testid="debt-group-ask-why"
          leftIcon={<MessageCircleQuestion aria-hidden className="h-4 w-4" />}
          onClick={() => onAskWhyOwed(askQuestion)}
          className="min-h-11 justify-self-start sm:col-span-3 sm:min-h-0"
        >
          {t("v2.debts.diagnosis.title")}
        </V2Button>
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
        subtitle={
          group && !s.isMonth
            ? t(`v2.debts.groupBy.${group.groupBy}`)
            : undefined
        }
        size={V2DrawerSize.XL}
        activeTabKey={s.tab}
        onTabChange={(key) => s.setTab(key as DebtGroupDrawerTab)}
        tabs={buildDebtGroupDrawerTabs(s, header)}
      />
    </>
  );
};
