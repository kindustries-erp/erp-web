import {
  GARAGE_CASE_CANCELLED_STATUS_NAME,
  GarageCaseColumnKey,
} from "@/v2/core/cases-garage";
import { TextFilterOperator } from "@/v2/shared/types/v2-table";
import type {
  V2OperatorFilter,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import {
  currentV2Month,
  withV2MonthFilter,
} from "@/v2/shared/utils/v2MonthFilter";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";

/** Điều kiện "mọi trạng thái trừ Phiếu hủy" (mặc định cũ), còn gặp ở URL và bộ lọc đã lưu. */
export const isExcludeCancelledFilter = (filter?: V2OperatorFilter): boolean =>
  filter?.operator === TextFilterOperator.NOT_EQUALS &&
  filter.value === GARAGE_CASE_CANCELLED_STATUS_NAME;

export const currentCaseMonth = currentV2Month;
export const caseMonthRange = v2MonthRange;

/** Bộ lọc mặc định của tab Phiếu dịch vụ: Kỳ là trọn tháng `month`, mọi trạng thái (phiếu hủy xếp cuối). */
export const buildCaseDefaultFilter = (
  month: string = currentV2Month(),
): Partial<V2TableQuery> =>
  withV2MonthFilter({}, month, GarageCaseColumnKey.PERIOD_DATE);
