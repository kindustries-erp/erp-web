import * as React from "react";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  V2_PERIOD_DATE_KEY,
  isV2MonthFilter,
  withV2MonthFilter,
} from "@/v2/shared/utils/v2MonthFilter";
import {
  parseV2TableQuery,
  writeV2TableQuery,
} from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useV2CurrentMonth } from "./useV2CurrentMonth";
import { useV2SearchParams } from "./useV2SearchParams";

/** `<tab>.month=yyyy-MM`: khoảng ngày trên URL là "tháng này" của tháng đó, sang tháng mới thì đổi theo. */
const monthParam = (tabKey: string) => `${tabKey}.month`;

/** URL đã giữ query của bảng (khóa `<tab>.*`, trừ nhóm trạng thái và dấu tháng) thì URL là nguồn duy nhất. */
const hasTableQuery = (params: URLSearchParams, tabKey: string) =>
  [...params.keys()].some(
    (key) =>
      key.startsWith(`${tabKey}.`) &&
      key !== `${tabKey}.status` &&
      key !== monthParam(tabKey),
  );

export interface V2MonthDefaultFilterOptions {
  /** Khóa tab, cũng là tiền tố khóa URL của bảng */
  tabKey: string;
  /** Các giá trị khác của page làm bảng dựng lại (nhóm trạng thái, số lần mở từ biểu đồ...) */
  groupKey?: string;
  /** Cột ngày lọc theo tháng, mặc định là cột Kỳ */
  columnKey?: string;
  /** Phần query luôn có (vd. số dòng mỗi trang); phải là hằng số để không đổi mỗi lần vẽ */
  base?: Partial<V2TableQuery>;
  enabled?: boolean;
}

/**
 * Query khởi tạo của một tab bảng: mặc định lọc "tháng này", chỉ dùng khi URL chưa có query của bảng.
 * - Đổi `groupKey` làm bảng dựng lại: dùng điều kiện gần nhất, để bộ lọc đã gỡ không tự bật lại.
 * - Sang tháng mới: khoảng ngày đang là "tháng này" thì đổi sang tháng mới; khoảng người dùng tự chọn thì giữ.
 */
export function useV2MonthDefaultFilter({
  tabKey,
  groupKey = "",
  columnKey = V2_PERIOD_DATE_KEY,
  base,
  enabled = true,
}: V2MonthDefaultFilterOptions) {
  const params = useV2SearchParams();
  const urlOwnsQuery = hasTableQuery(params, tabKey);
  const month = useV2CurrentMonth();
  const [rollCount, setRollCount] = React.useState(0);
  const last = React.useRef<Partial<V2TableQuery> | null>(null);
  /** Tháng mà điều kiện gần nhất đang bám theo; null khi người dùng đã đổi hoặc gỡ khoảng ngày. */
  const followed = React.useRef<string | null>(null);

  const rememberQuery = React.useCallback(
    (query: V2TableQuery) => {
      if (!enabled) return;
      const { columnFilters, columnSearch, columnOperators, dateRanges } =
        query;
      last.current = {
        columnFilters,
        columnSearch,
        columnOperators,
        dateRanges,
      };
      updateV2SearchParams((search) => {
        const name = monthParam(tabKey);
        const known = search.get(name) ?? followed.current;
        followed.current =
          [month, known].find((item) =>
            isV2MonthFilter(query, item, columnKey),
          ) ?? null;
        if (followed.current && hasTableQuery(search, tabKey))
          search.set(name, followed.current);
        else search.delete(name);
      });
    },
    [columnKey, enabled, month, tabKey],
  );

  React.useEffect(() => {
    if (!enabled) return;
    const marked = urlOwnsQuery
      ? params.get(monthParam(tabKey))
      : followed.current;
    const current = urlOwnsQuery
      ? parseV2TableQuery(params, tabKey)
      : last.current;
    if (
      !current ||
      marked === month ||
      !isV2MonthFilter(current, marked, columnKey)
    )
      return;
    const next = withV2MonthFilter(current, month, columnKey);
    last.current = next;
    followed.current = month;
    if (urlOwnsQuery) {
      updateV2SearchParams((search) => {
        writeV2TableQuery(
          search,
          { ...createInitialQuery({ ...base, ...next }), page: 1 },
          tabKey,
        );
        search.set(monthParam(tabKey), month);
      });
    }
    setRollCount((count) => count + 1);
  }, [base, columnKey, enabled, month, params, tabKey, urlOwnsQuery]);

  const initialQuery = React.useMemo(
    () =>
      !enabled || urlOwnsQuery
        ? base
        : {
            ...base,
            ...(last.current ?? withV2MonthFilter({}, month, columnKey)),
          },
    // `groupKey`, `rollCount` đổi thì bảng dựng lại, cần đọc lại điều kiện gần nhất.
    [base, columnKey, enabled, urlOwnsQuery, month, groupKey, rollCount],
  );

  return {
    initialQuery,
    rememberQuery,
    /** Đổi thì bảng dựng lại: đổi `groupKey` hoặc vừa sang tháng mới. */
    resetKey: rollCount ? `${groupKey}:${rollCount}` : groupKey,
  };
}
