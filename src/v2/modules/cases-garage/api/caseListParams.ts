import { TableSortState } from "@/v2/shared/types/v2-table";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { GarageCaseStatusGroup } from "@/v2/core/cases-garage";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { isExcludeCancelledFilter } from "../domain/caseDefaultFilter";
import type {
  CaseListParams,
  GarageCaseSource,
} from "../domain/caseQuery.type";

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

const STATUS_COLUMN = "statusName";

/**
 * Nhóm trạng thái đi kèm bộ lọc cột; người dùng đang lọc cột Trạng thái thì bỏ qua nhóm.
 * Điều kiện "trừ Phiếu hủy" (URL, bộ lọc đã lưu) không mâu thuẫn với nhóm nào nên vẫn gửi nhóm.
 */
const columnFiltersWithGroup = (
  query: V2TableQuery,
  group: GarageCaseStatusGroup,
) => {
  const operator = query.columnOperators[STATUS_COLUMN];
  const filteringStatus =
    Boolean(query.columnFilters[STATUS_COLUMN]?.length) ||
    Boolean(query.columnSearch[STATUS_COLUMN]) ||
    (Boolean(operator) && !isExcludeCancelledFilter(operator));
  return group === GarageCaseStatusGroup.ALL || filteringStatus
    ? query.columnFilters
    : { ...query.columnFilters, statusTab: [group] };
};

/**
 * Query của bảng V2 → tham số `GET api/v2/cases-garage`. Khóa cột của bảng trùng khóa API.
 * `caseSource` là nhóm phiếu của tab (Phiếu dịch vụ hay Phiếu dịch vụ OJ).
 */
export const toCaseListParams = (
  query: V2TableQuery,
  statusGroup: GarageCaseStatusGroup = GarageCaseStatusGroup.ALL,
  caseSource?: GarageCaseSource,
): CaseListParams => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  caseSource,
  sort:
    query.sorts
      .map(
        (sort) =>
          `${sort.direction === TableSortState.DESC ? "-" : ""}${sort.columnKey}`,
      )
      .join(",") || undefined,
  column_filters: json(columnFiltersWithGroup(query, statusGroup)),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  date_ranges: json(query.dateRanges),
  summary_keys: toSummaryKeysParam(query),
});
