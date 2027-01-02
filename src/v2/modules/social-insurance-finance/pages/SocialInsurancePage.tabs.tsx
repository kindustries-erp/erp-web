import {
  AlertCircle,
  ArrowUpDown,
  LayoutGrid,
  Table2,
  Wallet,
} from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { payMoney } from "@/v2/core/payroll";
import {
  InsuranceBranchTable,
  InsuranceChangePanel,
  InsuranceSheetPanel,
  type InsuranceBranchRow,
} from "@/v2/core/social-insurance";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import {
  CHANGES_TAB,
  PERIOD_PARAM,
  SHEET_PARAM,
  SHEET_TAB,
  type SocialInsurancePageState,
} from "./SocialInsurancePage.hook";

/** Ba tab dạng chip: Tổng quan, Bảng đóng và C12, Tăng giảm. */
export function buildSocialInsuranceTabs(
  state: SocialInsurancePageState,
): V2ModuleTab<InsuranceBranchRow>[] {
  const { s, branches, current, period } = state;
  const month = monthLabel(period);
  const branchId = current?.branch.id ?? null;
  const panelKey = `${period}-${branchId ?? ""}`;
  const common = {
    kind: "dashboard" as const,
    sharedParams: [PERIOD_PARAM, SHEET_PARAM],
  };
  const sum = (key: "people" | "total" | "mismatches") =>
    branches.reduce((total, row) => total + row[key], 0);
  /** Chip: số người, tổng phải đóng, số dòng lệch; tooltip nói rõ từng số. */
  const chip = (
    heading: string,
    people: number,
    total: number,
    mismatches: number,
  ) => {
    const metrics = [
      { value: payMoney(total), icon: Wallet, tooltip: s("tabs.total") },
      {
        value: String(mismatches),
        icon: AlertCircle,
        tooltip: s("tabs.mismatches"),
        tone: mismatches > 0 ? ("warning" as const) : undefined,
      },
    ];
    return {
      badgeCount: people,
      badgeCountSuffix: s("tabs.people"),
      metrics,
      tooltipRows: [
        { label: heading },
        ...metrics.map(({ tooltip: label, value, icon, tone }) => ({
          label,
          value,
          icon,
          tone,
        })),
      ],
    };
  };

  return [
    {
      ...common,
      key: "overview",
      label: s("tabs.overview"),
      icon: LayoutGrid,
      ...(state.overview.data &&
        chip(
          s("tabs.monthHeading", { month }),
          sum("people"),
          sum("total"),
          sum("mismatches"),
        )),
      content: (
        <InsuranceBranchTable
          rows={branches}
          loading={state.overview.isFetching}
          onOpen={state.openSheet}
        />
      ),
    },
    {
      ...common,
      key: SHEET_TAB,
      label: s("tabs.sheet"),
      icon: Table2,
      ...(current &&
        chip(
          s("tabs.sheetHeading", { branch: current.branch.name, month }),
          current.people,
          current.total,
          current.mismatches,
        )),
      content: (
        <InsuranceSheetPanel
          key={panelKey}
          period={period}
          branchId={branchId}
          canUpdate={state.canUpdate}
        />
      ),
    },
    {
      ...common,
      key: CHANGES_TAB,
      label: s("tabs.changes"),
      icon: ArrowUpDown,
      content: (
        <InsuranceChangePanel
          key={panelKey}
          period={period}
          branchId={branchId}
        />
      ),
    },
  ];
}
