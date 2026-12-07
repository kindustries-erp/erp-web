import * as React from "react";
import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCashflowDashboardQuery } from "../../api";
import {
  buildGarageCashflowChipStats,
  type GarageCashflowChipStats,
} from "./GarageCashflowChipStats";
import { currentWeekRange } from "./overview/garageCashflowPeriod.helper";

/**
 * Số liệu chip trang thu chi theo kỳ đang chọn. Dùng chung khóa cache với tab Tổng quan
 * nên không gọi thêm API khi đã mở tab đó. Chỉ gọi khi trang đã qua cổng quyền đọc thu chi.
 */
export function useGarageCashflowChipStats(
  period: V2DateRangeValue,
): GarageCashflowChipStats {
  const { t } = useV2Translation();
  const { data } = useGarageCashflowDashboardQuery(period.from, period.to);
  // Tính lại mỗi lần render để trang mở qua tuần mới không giữ tuần cũ.
  const { from, to } = currentWeekRange();
  const week = React.useMemo(() => ({ from, to }), [from, to]);
  const { data: weekData } = useGarageCashflowDashboardQuery(
    week.from,
    week.to,
  );
  return React.useMemo(
    () =>
      buildGarageCashflowChipStats(
        data,
        t,
        period,
        weekData && { range: week, dashboard: weekData },
      ),
    [data, t, period, week, weekData],
  );
}
