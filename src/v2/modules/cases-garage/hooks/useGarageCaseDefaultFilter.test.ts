import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import {
  parseV2TableQuery,
  writeV2TableQuery,
} from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import {
  buildCaseDefaultFilter,
  caseMonthRange,
} from "../domain/caseDefaultFilter";
import { useGarageCaseDefaultFilter } from "./useGarageCaseDefaultFilter";

const DECEMBER = buildCaseDefaultFilter("2026-12");
const JANUARY = buildCaseDefaultFilter("2027-01");
const DEC = caseMonthRange("2026-12");
const JAN = caseMonthRange("2027-01");
const DEC_URL = `&cases.page=3&cases.dr=periodDate:${DEC.from},${DEC.to}`;

const setup = (search = "", enabled = true) => {
  window.history.replaceState(null, "", `/cases-garage?tab=cases${search}`);
  return renderHook(
    ({ group }) => useGarageCaseDefaultFilter("cases", group, enabled),
    { initialProps: { group: "all" } },
  );
};
const urlParams = () => new URLSearchParams(window.location.search);
const urlRange = () =>
  parseV2TableQuery(urlParams(), "cases").dateRanges?.periodDate;
const query = (periodDate?: V2DateRange, page = 1) =>
  createInitialQuery({
    ...DECEMBER,
    page,
    columnFilters: { branchName: ["Phổ Quang"] },
    dateRanges: periodDate ? { periodDate } : {},
  });
/** Người dùng đổi bộ lọc: bảng ghi URL rồi báo query mới. */
const change = (
  hook: ReturnType<typeof setup>,
  next: ReturnType<typeof query>,
) =>
  act(() => {
    updateV2SearchParams((params) => writeV2TableQuery(params, next, "cases"));
    hook.result.current.rememberQuery(next);
  });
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

describe("useGarageCaseDefaultFilter: mở tab", () => {
  it("URL trống hoặc chỉ có nhóm trạng thái thì dùng mặc định", () => {
    expect(setup().result.current.initialQuery).toEqual(DECEMBER);
    expect(
      setup("&cases.status=completed&oj.q=GN").result.current.initialQuery,
    ).toEqual(DECEMBER);
    expect(setup("", false).result.current.initialQuery).toBeUndefined();
  });

  it("URL đã có query của bảng, kể cả khôi phục sau, thì không áp mặc định", () => {
    expect(setup("&cases.q=an").result.current.initialQuery).toBeUndefined();
    const { result } = setup();
    act(() => updateV2SearchParams((params) => params.set("cases.page", "2")));
    expect(result.current.initialQuery).toBeUndefined();
  });

  it("đã gỡ bộ lọc rồi đổi nhóm trạng thái thì không bật lại mặc định", () => {
    const { result, rerender } = setup();
    act(() => result.current.rememberQuery(createInitialQuery()));
    rerender({ group: "completed" });
    expect(result.current.initialQuery).toMatchObject({
      dateRanges: {},
      columnOperators: {},
    });
  });
});

describe("useGarageCaseDefaultFilter: 31/12 sang 01/01", () => {
  it("chưa đổi gì: bảng dựng lại với tháng 1", () => {
    const { result } = setup();
    act(() => result.current.rememberQuery(query(DEC)));
    const before = result.current.resetKey;
    passMidnight();
    expect(result.current.resetKey).not.toBe(before);
    expect(result.current.initialQuery).toMatchObject(JANUARY);
  });

  it("đã sang trang: URL đổi sang tháng 1, về trang 1, giữ điều kiện khác", () => {
    const hook = setup();
    change(hook, query(DEC, 3));
    expect(urlParams().get("cases.month")).toBe("2026-12");
    passMidnight();
    expect(urlRange()).toEqual(JAN);
    expect(urlParams().get("cases.month")).toBe("2027-01");
    expect(urlParams().get("cases.page")).toBeNull();
    expect(urlParams().get("cases.cf")).toContain("Phổ Quang");
  });

  it("mở lại URL lưu từ tháng 12: có dấu tháng thì đổi, không có thì giữ", () => {
    vi.setSystemTime(new Date("2027-01-01T08:00:00+07:00"));
    const marked = setup(`${DEC_URL}&cases.month=2026-12`);
    expect(urlRange()).toEqual(JAN);
    marked.unmount();
    setup(DEC_URL);
    expect(urlRange()).toEqual(DEC);
  });

  it("URL cũ lọc theo Ngày tiếp nhận thì giữ nguyên", () => {
    vi.setSystemTime(new Date("2027-01-01T08:00:00+07:00"));
    const old = `cases.dr=caseDate:${DEC.from},${DEC.to}`;
    const { result } = setup(`&${old}&cases.month=2026-12`);
    expect(result.current.initialQuery).toBeUndefined();
    expect(
      parseV2TableQuery(urlParams(), "cases").dateRanges?.caseDate,
    ).toEqual(DEC);
  });

  it("khoảng tự chọn hoặc đã gỡ thì không bị đổi", () => {
    const november = { from: "2026-11-01", to: "2026-11-30" };
    const picked = setup();
    change(picked, query(DEC, 2));
    change(picked, query(november));
    expect(urlParams().get("cases.month")).toBeNull();
    const key = picked.result.current.resetKey;
    passMidnight();
    expect(urlRange()).toEqual(november);
    expect(picked.result.current.resetKey).toBe(key);
    // Sang tháng 1 rồi chủ động chọn lại tháng 12 thì giữ tháng 12.
    change(picked, query(DEC));
    expect(urlRange()).toEqual(DEC);
    expect(urlParams().get("cases.month")).toBeNull();
    picked.unmount();
  });

  it("đã gỡ hết bộ lọc thì sang tháng không bật lại", () => {
    const { result } = setup();
    act(() => result.current.rememberQuery(createInitialQuery()));
    passMidnight();
    expect(result.current.initialQuery?.dateRanges).toEqual({});
  });
});
