import { GarageCaseColumnKey } from "@/v2/core/cases-garage";
import { useV2MonthDefaultFilter } from "@/v2/shared/hooks/useV2MonthDefaultFilter";

/** Tab danh sách phiếu mặc định lọc Kỳ tháng này; quy tắc nằm ở `useV2MonthDefaultFilter`. */
export const useGarageCaseDefaultFilter = (
  tabKey: string,
  statusGroup: string,
  enabled: boolean,
) =>
  useV2MonthDefaultFilter({
    tabKey,
    groupKey: statusGroup,
    columnKey: GarageCaseColumnKey.PERIOD_DATE,
    enabled,
  });
