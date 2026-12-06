import * as React from "react";
import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCashflowDashboardQuery } from "../../api";
import {
  buildGarageCashflowChipStats,
  type GarageCashflowChipStats,
} from "./GarageCashflowChipStats";

/**
 * Số liệu chip trang thu chi theo kỳ đang chọn. Dùng chung khóa cache với tab Tổng quan
 * nên không gọi thêm API khi đã mở tab đó. Chỉ gọi khi trang đã qua cổng quyền đọc thu chi.
 */
export function useGarageCashflowChipStats(
  period: V2DateRangeValue,
): GarageCashflowChipStats {
  const { t } = useV2Translation();
  const { data } = useGarageCashflowDashboardQuery(period.from, period.to);
  return React.useMemo(() => buildGarageCashflowChipStats(data, t), [data, t]);
}
