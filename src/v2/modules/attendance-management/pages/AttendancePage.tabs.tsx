import {
  CalendarCheck,
  CalendarDays,
  AlertCircle,
  LayoutGrid,
  Lock,
} from "lucide-react";
import {
  AttendanceSheetPanel,
  formatDays,
  monthLabel,
  type AttendanceBranchRow,
} from "@/v2/core/attendance";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import { AttendanceOverview } from "./AttendanceOverview";
import {
  PERIOD_PARAM,
  SHEET_PARAM,
  SHEET_TAB,
  type AttendancePageState,
} from "./AttendancePage.hook";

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

/** Hai tab dạng chip như Hoạt động garage: Tổng quan mọi chi nhánh, rồi Bảng công của một chi nhánh. */
export function buildAttendanceTabs(
  s: AttendancePageState,
): V2ModuleTab<AttendanceBranchRow>[] {
  const { a, branches, current } = s;
  const month = monthLabel(s.period);
  const sum = (key: "work" | "missing") =>
    branches.reduce((total, row) => total + row[key], 0);
  const workMetrics = (work: number, missing: number) => [
    {
      value: formatDays(work),
      icon: CalendarCheck,
      tooltip: a("tabs.work"),
    },
    {
      value: formatDays(missing),
      icon: AlertCircle,
      tooltip: a("tabs.missing"),
      tone: missing > 0 ? ("warning" as const) : undefined,
    },
  ];
  const overviewMetrics = [
    {
      value: `${branches.filter((b) => b.status === "LOCKED").length}/${branches.length}`,
      icon: Lock,
      tooltip: a("tabs.lockedBranches"),
    },
    ...workMetrics(sum("work"), sum("missing")),
  ];
  const sheetMetrics = current && workMetrics(current.work, current.missing);

  return [
    {
      key: "overview",
      label: a("tabs.overview"),
      icon: LayoutGrid,
      kind: "dashboard",
      sharedParams: SHARED_PARAMS,
      ...(s.overview.data && {
        badgeCount: s.overview.data.employeeTotal,
        badgeCountSuffix: a("tabs.people"),
        metrics: overviewMetrics,
        tooltipRows: tooltip(
          a("tabs.monthHeading", { month }),
          overviewMetrics,
        ),
      }),
      content: <AttendanceOverview state={s} />,
    },
    {
      key: SHEET_TAB,
      label: a("tabs.sheet"),
      icon: CalendarDays,
      kind: "dashboard",
      sharedParams: SHARED_PARAMS,
      ...(current &&
        sheetMetrics && {
          badgeCount: current.employeeCount,
          badgeCountSuffix: a("tabs.people"),
          metrics: sheetMetrics,
          tooltipRows: tooltip(
            a("tabs.sheetHeading", { branch: current.branch.name, month }),
            sheetMetrics,
          ),
        }),
      content: (
        <AttendanceSheetPanel
          key={`${s.period}-${current?.branch.id ?? ""}`}
          period={s.period}
          branchId={current?.branch.id ?? null}
          canUpdate={s.canUpdate}
          canApprove={s.canApprove}
        />
      ),
    },
  ];
}
