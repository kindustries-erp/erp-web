import * as React from "react";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import {
  parseV2TableQuery,
  writeV2TableQuery,
} from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import {
  buildCaseDefaultFilter,
  isCaseMonthRange,
  withCaseMonth,
} from "../domain/caseDefaultFilter";
import { useCurrentCaseMonth } from "./useCurrentCaseMonth";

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

/**
 * Query khởi tạo của một tab danh sách phiếu. Bộ lọc mặc định chỉ dùng khi URL chưa có query của bảng.
 * - Đổi nhóm trạng thái làm bảng dựng lại: dùng điều kiện gần nhất, để bộ lọc đã gỡ không tự bật lại.
 * - Sang tháng mới: khoảng ngày đang là "tháng này" thì đổi sang tháng mới; khoảng người dùng tự chọn thì giữ.
 */
export function useGarageCaseDefaultFilter(
  tabKey: string,
  statusGroup: string,
  enabled: boolean,
) {
  const params = useV2SearchParams();
  const urlOwnsQuery = hasTableQuery(params, tabKey);
  const month = useCurrentCaseMonth();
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
          [month, known].find((item) => isCaseMonthRange(query, item)) ?? null;
        if (followed.current && hasTableQuery(search, tabKey))
          search.set(name, followed.current);
        else search.delete(name);
      });
    },
    [enabled, month, tabKey],
  );

  React.useEffect(() => {
    if (!enabled) return;
    const marked = urlOwnsQuery
      ? params.get(monthParam(tabKey))
      : followed.current;
    const current = urlOwnsQuery
      ? parseV2TableQuery(params, tabKey)
      : last.current;
    if (!current || marked === month || !isCaseMonthRange(current, marked))
      return;
    const next = withCaseMonth(current, month);
    last.current = next;
    followed.current = month;
    if (urlOwnsQuery) {
      updateV2SearchParams((search) => {
        writeV2TableQuery(
          search,
          { ...createInitialQuery(next), page: 1 },
          tabKey,
        );
        search.set(monthParam(tabKey), month);
      });
    }
    setRollCount((count) => count + 1);
  }, [enabled, month, params, tabKey, urlOwnsQuery]);

  const initialQuery = React.useMemo(
    () =>
      !enabled || urlOwnsQuery
        ? undefined
        : (last.current ?? buildCaseDefaultFilter(month)),
    // `statusGroup`, `rollCount` đổi thì bảng dựng lại, cần đọc lại điều kiện gần nhất.
    [enabled, urlOwnsQuery, month, statusGroup, rollCount],
  );

  return {
    initialQuery,
    rememberQuery,
    /** Đổi thì bảng dựng lại: đổi nhóm trạng thái hoặc vừa sang tháng mới. */
    resetKey: rollCount ? `${statusGroup}:${rollCount}` : statusGroup,
  };
}
