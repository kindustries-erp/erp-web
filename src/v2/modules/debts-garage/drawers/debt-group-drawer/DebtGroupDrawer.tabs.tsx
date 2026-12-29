import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import {
  DebtBreakdownList,
  DebtPartyAmounts,
  buildDebtScopeFilterGroup,
  type DebtGroupCaseRow,
} from "@/v2/core/debts";
import type * as React from "react";
import type { V2FilterGroup, V2TabItemData } from "@/v2/shared/components";
import { DebtGroupCasesTable } from "./DebtGroupCasesTable";
import type { DebtGroupDrawerState } from "./DebtGroupDrawer.hook";
import {
  voucherDrawerStateFromCase,
  type DebtVoucherType,
} from "./debtGroupVoucherDrawer.helper";

/**
 * Menu phiếu DV trong tab: tab Phải thu có "Tạo phiếu thu", tab Phải trả có "Tạo phiếu chi".
 * Cần quyền tạo phiếu thu chi garage; phiếu không gắn vụ việc hoặc hết nợ thì không có menu.
 */
const caseActions =
  (s: DebtGroupDrawerState, type: DebtVoucherType) =>
  (row: DebtGroupCaseRow) => {
    if (!s.canCreateVoucher || !voucherDrawerStateFromCase(type, row))
      return [];
    const receipt = type === "RECEIPT";
    return [
      {
        groupLabel: s.t("v2.debts.rowActions.voucherGroup", "Phiếu thu / chi"),
        items: [
          {
            label: receipt
              ? s.t("v2.debtsGarage.groupDrawer.createReceipt")
              : s.t("v2.debts.rowActions.createPayment", "Tạo phiếu chi"),
            icon: receipt ? (
              <ArrowDownLeft className="h-3.5 w-3.5" />
            ) : (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ),
            onClick: () => s.openVoucher(type, row),
          },
        ],
      },
    ];
  };

/** "Chưa thanh toán | Tất cả" cho bảng phiếu của tháng. */
const monthScopeFilter = (s: DebtGroupDrawerState): V2FilterGroup => {
  const group = buildDebtScopeFilterGroup(s.t, s.scope, s.setScope);
  return {
    ...group,
    items: group.items.map((item) =>
      item.key === "outstanding"
        ? { ...item, label: s.t("v2.debtsGarage.groupDrawer.unpaidCases") }
        : item,
    ),
  };
};

/**
 * Tab Phải thu, Phải trả (bảng phiếu + phần theo bên) và Liên quan (khách hàng, NCC của nhóm).
 * Nhóm theo tháng chỉ có tab Phải thu.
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
      // Theo tháng: đếm đúng số phiếu đang hiện (mặc định chỉ phiếu chưa thanh toán).
      badgeCount: (s.isMonth ? q.data?.total : group?.caseCount) ?? 0,
      content: (
        <div
          className="flex flex-col gap-3"
          data-testid={`debt-group-tab-${direction}`}
        >
          {header}
          {group && <DebtPartyAmounts direction={direction} amounts={group} />}
          <DebtGroupCasesTable
            key={s.isMonth ? s.scope : undefined}
            filterGroup={s.isMonth ? monthScopeFilter(s) : undefined}
            direction={direction}
            data={q.data}
            loading={q.isFetching}
            onQueryChange={s.setQuery(direction)}
            group={s.group ?? undefined}
            rowActions={caseActions(
              s,
              direction === "RECEIVABLE" ? "RECEIPT" : "PAYMENT",
            )}
          />
        </div>
      ),
    };
  };
  if (s.isMonth) return [directionTab("RECEIVABLE")];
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
