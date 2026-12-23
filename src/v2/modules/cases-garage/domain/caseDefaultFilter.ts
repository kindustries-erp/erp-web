import { endOfMonth, format } from "date-fns";
import { GarageCaseColumnKey } from "@/v2/core/cases-garage";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { getZonedWallClockDate } from "@/v2/shared/utils/v2TimezoneHelper";
import { TextFilterOperator } from "@/v2/shared/types/v2-table";
import type {
  V2DateRange,
  V2OperatorFilter,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";

/** Tên trạng thái phiếu hủy do API trả (`CASE_STATUS_LABELS`): giá trị lọc, không phải nhãn UI. */
const CANCELLED_STATUS_NAME = "Phiếu hủy";

/** Điều kiện "mọi trạng thái trừ Phiếu hủy" của cột Trạng thái. */
export const isExcludeCancelledFilter = (filter?: V2OperatorFilter): boolean =>
  filter?.operator === TextFilterOperator.NOT_EQUALS &&
  filter.value === CANCELLED_STATUS_NAME;

/** Tháng hiện tại `yyyy-MM` theo múi giờ cài đặt, cùng cách tính preset "Tháng này" của bộ chọn ngày. */
export const currentCaseMonth = (now: Date = new Date()): string =>
  format(
    getZonedWallClockDate(now, useV2UiSettingsStore.getState().timezone),
    "yyyy-MM",
  );

/** Trọn tháng `yyyy-MM`: từ ngày 1 đến ngày cuối tháng. */
export const caseMonthRange = (month: string): Required<V2DateRange> => {
  const [year, index] = month.split("-").map(Number);
  const last = endOfMonth(new Date(year, index - 1, 1));
  return { from: `${month}-01`, to: format(last, "yyyy-MM-dd") };
};

/** Khoảng Ngày tiếp nhận của query có đúng trọn tháng `month` không. */
export const isCaseMonthRange = (
  query: Partial<V2TableQuery>,
  month: string | null,
): boolean => {
  const range = query.dateRanges?.[GarageCaseColumnKey.CASE_DATE];
  if (!month || !range) return false;
  const { from, to } = caseMonthRange(month);
  return range.from === from && range.to === to;
};

/** Đổi khoảng Ngày tiếp nhận của query sang trọn tháng `month`, giữ điều kiện khác. */
export const withCaseMonth = (
  query: Partial<V2TableQuery>,
  month: string,
): Partial<V2TableQuery> => ({
  ...query,
  dateRanges: {
    ...query.dateRanges,
    [GarageCaseColumnKey.CASE_DATE]: caseMonthRange(month),
  },
});

/** Bộ lọc mặc định của tab Phiếu dịch vụ: tiếp nhận trong tháng `month`, trừ phiếu hủy. */
export const buildCaseDefaultFilter = (
  month: string = currentCaseMonth(),
): Partial<V2TableQuery> =>
  withCaseMonth(
    {
      columnOperators: {
        [GarageCaseColumnKey.STATUS_NAME]: {
          operator: TextFilterOperator.NOT_EQUALS,
          value: CANCELLED_STATUS_NAME,
        },
      },
    },
    month,
  );
