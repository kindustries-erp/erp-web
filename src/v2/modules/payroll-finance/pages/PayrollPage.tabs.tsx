import {
  AlertCircle,
  ArrowLeftRight,
  LayoutGrid,
  Lock,
  ReceiptText,
  Scale,
  Table2,
  Wallet,
} from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import {
  PaymentPanel,
  PayrollBranchTable,
  PayrollProfilePanel,
  PayrollSettingPanel,
  PayrollSheetPanel,
  payMoney,
  type PayrollBranchRow,
} from "@/v2/core/payroll";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import {
  PAYMENTS_TAB,
  PERIOD_PARAM,
  PROFILES_TAB,
  SHEET_PARAM,
  SHEET_TAB,
  type PayrollPageState,
} from "./PayrollPage.hook";

const SHARED_PARAMS = [PERIOD_PARAM, SHEET_PARAM];

/** Tooltip của chip: dòng đầu nói rõ số đang đếm cái gì, rồi từng số liệu. */
const tooltip = (
  heading: string,
  metrics: (V2TabMetric & { icon: typeof Lock })[],
): V2TabTooltipRow[] => [
  { label: heading },
  ...metrics.map(({ tooltip: label, value, icon, tone }) => ({
    label,
    value: String(value),
    icon,
    tone,
  })),
];

/** Các tab dạng chip như Hoạt động garage: Tổng quan, Bảng lương, Đối soát chi, Hồ sơ lương, Mức pháp định. */
export function buildPayrollTabs(
  s: PayrollPageState,
): V2ModuleTab<PayrollBranchRow>[] {
  const { p, branches, current, period } = s;
  const month = monthLabel(period);
  const branchId = current?.branch.id ?? null;
  const panelKey = `${period}-${branchId ?? ""}`;
  const sum = (key: "employees" | "net" | "missing") =>
    branches.reduce((total, row) => total + row[key], 0);
  const metrics = (net: number, missing: number) => [
    { value: payMoney(net), icon: Wallet, tooltip: p("tabs.net") },
    {
      value: String(missing),
      icon: AlertCircle,
      tooltip: p("tabs.missing"),
      tone: missing > 0 ? ("warning" as const) : undefined,
    },
  ];
  const overviewMetrics = [
    {
      value: `${branches.filter((b) => b.status === "LOCKED").length}/${branches.length}`,
      icon: Lock,
      tooltip: p("tabs.lockedBranches"),
    },
    ...metrics(sum("net"), sum("missing")),
  ];
  const sheetMetrics = current && metrics(current.net, current.missing);
  const common = { kind: "dashboard" as const, sharedParams: SHARED_PARAMS };

  return [
    {
      ...common,
      key: "overview",
      label: p("tabs.overview"),
      icon: LayoutGrid,
      ...(s.overview.data && {
        badgeCount: sum("employees"),
        badgeCountSuffix: p("tabs.people"),
        metrics: overviewMetrics,
        tooltipRows: tooltip(
          p("tabs.monthHeading", { month }),
          overviewMetrics,
        ),
      }),
      content: (
        <PayrollBranchTable
          rows={branches}
          loading={s.overview.isFetching}
          onOpen={(id) => s.openTab(SHEET_TAB, id)}
        />
      ),
    },
    {
      ...common,
      key: SHEET_TAB,
      label: p("tabs.sheet"),
      icon: Table2,
      ...(current &&
        sheetMetrics && {
          badgeCount: current.employees,
          badgeCountSuffix: p("tabs.people"),
          metrics: sheetMetrics,
          tooltipRows: tooltip(
            p("tabs.sheetHeading", { branch: current.branch.name, month }),
            sheetMetrics,
          ),
        }),
      content: (
        <PayrollSheetPanel
          key={panelKey}
          period={period}
          branchId={branchId}
          canUpdate={s.canUpdate}
          canApprove={s.canApprove}
          onOpenProfiles={() => s.openTab(PROFILES_TAB)}
        />
      ),
    },
    {
      ...common,
      key: PAYMENTS_TAB,
      label: p("tabs.payments"),
      icon: ArrowLeftRight,
      content: (
        <PaymentPanel
          key={panelKey}
          period={period}
          branchId={branchId}
          canUpdate={s.canUpdate}
        />
      ),
    },
    {
      ...common,
      key: PROFILES_TAB,
      label: p("tabs.profiles"),
      icon: ReceiptText,
      content: (
        <PayrollProfilePanel
          key={panelKey}
          period={period}
          branch={current?.branch ?? null}
          branches={branches.map((b) => b.branch)}
          canUpdate={s.canUpdate}
        />
      ),
    },
    {
      ...common,
      key: "settings",
      label: p("tabs.settings"),
      icon: Scale,
      content: (
        <PayrollSettingPanel
          period={period}
          canUpdate={s.canUpdate && s.companyWide}
          canApprove={s.canApprove && s.companyWide}
        />
      ),
    },
  ];
}
