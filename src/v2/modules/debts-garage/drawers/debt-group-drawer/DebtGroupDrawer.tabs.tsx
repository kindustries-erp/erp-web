import { Banknote } from "lucide-react";
import {
  DebtBreakdownList,
  DebtPartyAmounts,
  type DebtGroupCaseRow,
} from "@/v2/core/debts";
import type * as React from "react";
import type { V2TabItemData } from "@/v2/shared/components";
import { DebtGroupCasesTable } from "./DebtGroupCasesTable";
import {
  toDebtVoucherTarget,
  type DebtGroupDrawerState,
} from "./DebtGroupDrawer.hook";

/** Hành động "Tạo phiếu thu" trên phiếu phải thu còn nợ (cần quyền tạo phiếu thu chi garage). */
const receiptActions = (s: DebtGroupDrawerState) => (row: DebtGroupCaseRow) => {
  const target = toDebtVoucherTarget(row);
  if (!s.canCreateVoucher || !target) return [];
  return [
    {
      items: [
        {
          label: s.t("v2.debtsGarage.groupDrawer.createReceipt"),
          icon: <Banknote className="h-3.5 w-3.5" />,
          onClick: () => s.setVoucher(target),
        },
      ],
    },
  ];
};

/**
 * Tab Phải thu, Phải trả (bảng phiếu + phần theo bên) và Liên quan (khách hàng, NCC của nhóm).
 * `header` (ba thẻ tổng) đứng đầu mọi tab vì nội dung tab thay cho `children` của drawer.
 */
export function buildDebtGroupDrawerTabs(
  s: DebtGroupDrawerState,
  header: React.ReactNode,
): V2TabItemData[] {
  const { t } = s;
  const directionTab = (direction: "RECEIVABLE" | "PAYABLE") => {
    const q = direction === "RECEIVABLE" ? s.receivable : s.payable;
    const group = q.data?.extra?.group;
    return {
      key: direction,
      label: t(`v2.debts.direction.${direction}`),
      badgeCount: group?.caseCount ?? 0,
      content: (
        <div
          className="flex flex-col gap-3"
          data-testid={`debt-group-tab-${direction}`}
        >
          {header}
          {group && <DebtPartyAmounts direction={direction} amounts={group} />}
          <DebtGroupCasesTable
            direction={direction}
            data={q.data}
            loading={q.isFetching}
            onQueryChange={s.setQuery(direction)}
            rowActions={
              direction === "RECEIVABLE" ? receiptActions(s) : undefined
            }
          />
        </div>
      ),
    };
  };
  return [
    directionTab("RECEIVABLE"),
    directionTab("PAYABLE"),
    {
      key: "related",
      label: t("v2.debtsGarage.groupDrawer.related"),
      content: (
        <div
          className="flex flex-col gap-3"
          data-testid="debt-group-tab-related"
        >
          {header}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <DebtBreakdownList
              title={t("v2.debtsGarage.groupDrawer.receivableParties")}
              rows={s.receivable.data?.extra?.breakdown}
              loading={s.receivable.isLoading}
            />
            <DebtBreakdownList
              title={t("v2.debtsGarage.groupDrawer.payableParties")}
              rows={s.payable.data?.extra?.breakdown}
              loading={s.payable.isLoading}
            />
          </div>
        </div>
      ),
    },
  ];
}
