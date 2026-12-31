import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import {
  parseV2TableQuery,
  writeV2TableQuery,
} from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useV2MonthDefaultFilter } from "./useV2MonthDefaultFilter";

const DEC = { from: "2026-12-01", to: "2026-12-31" };
const JAN = { from: "2027-01-01", to: "2027-01-31" };
const BASE = { pageSize: 100 };

const setup = (search = "", columnKey?: string) => {
  window.history.replaceState(null, "", `/invoices-finance?tab=in${search}`);
  return renderHook(
    ({ groupKey }) =>
      useV2MonthDefaultFilter({
        tabKey: "in",
        groupKey,
        columnKey,
        base: BASE,
      }),
    { initialProps: { groupKey: "a" } },
  );
};
const passMidnight = () =>
  act(() => {
    vi.setSystemTime(new Date("2027-01-01T00:00:30+07:00"));
    vi.advanceTimersByTime(60_000);
  });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-31T23:58:00+07:00"));
  useV2UiSettingsStore.setState({ timezone: "Asia/Ho_Chi_Minh" });
});
afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("useV2MonthDefaultFilter", () => {
  it("mặc định cột Kỳ tháng này kèm phần query luôn có; nhận khóa cột khác", () => {
    expect(setup().result.current.initialQuery).toEqual({
      pageSize: 100,
      dateRanges: { periodDate: DEC },
    });
    expect(setup("", "caseDate").result.current.initialQuery).toEqual({
      pageSize: 100,
      dateRanges: { caseDate: DEC },
    });
  });

  it("URL đã có query của bảng thì chỉ còn phần luôn có; tab khác không ảnh hưởng", () => {
    expect(setup("&in.q=an").result.current.initialQuery).toEqual(BASE);
    expect(
      setup("&in-lines.q=an&in.status=new").result.current.initialQuery,
    ).toMatchObject({ dateRanges: { periodDate: DEC } });
  });

  it("đã gỡ Kỳ rồi bảng dựng lại thì không bật lại, vẫn giữ phần luôn có", () => {
    const { result, rerender } = setup();
    act(() => result.current.rememberQuery(createInitialQuery()));
    rerender({ groupKey: "b" });
    expect(result.current.initialQuery).toMatchObject({
      pageSize: 100,
      dateRanges: {},
    });
  });

  it("sang tháng mới: URL đổi theo và giữ số dòng mỗi trang", () => {
    const { result } = setup();
    const next = createInitialQuery({
      ...BASE,
      page: 2,
      dateRanges: { periodDate: DEC },
    });
    act(() => {
      updateV2SearchParams((params) => writeV2TableQuery(params, next, "in"));
      result.current.rememberQuery(next);
    });
    passMidnight();
    const params = new URLSearchParams(window.location.search);
    expect(parseV2TableQuery(params, "in")).toMatchObject({
      pageSize: 100,
      dateRanges: { periodDate: JAN },
    });
    expect(params.get("in.month")).toBe("2027-01");
  });
});
