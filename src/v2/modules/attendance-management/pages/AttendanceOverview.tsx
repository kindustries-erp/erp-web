import { AttendanceBranchTable } from "@/v2/core/attendance";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import type { AttendancePageState } from "./AttendancePage.hook";

/** Tổng hợp tháng: mỗi chi nhánh một dòng, nhắc nhân viên chưa gán chi nhánh. */
export function AttendanceOverview({ state }: { state: AttendancePageState }) {
  const { a, overview, branches, openSheet } = state;
  const unassigned = overview.data?.unassigned ?? 0;
  return (
    <div className="space-y-4" data-testid="attendance-overview">
      {unassigned > 0 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {a("overview.unassigned", { count: unassigned })}
        </V2AlertBanner>
      )}
      <AttendanceBranchTable
        rows={branches}
        loading={overview.isFetching}
        onOpen={openSheet}
      />
    </div>
  );
}
