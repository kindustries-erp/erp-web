import { describe, expect, it } from "vitest";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { TextFilterOperator } from "@/v2/shared/types/v2-table";
import {
  buildCaseDefaultFilter,
  caseMonthRange,
  currentCaseMonth,
  isExcludeCancelledFilter,
} from "./caseDefaultFilter";

describe("bộ lọc mặc định của tab Phiếu dịch vụ", () => {
  it("trọn tháng này, mọi trạng thái trừ Phiếu hủy", () => {
    expect(buildCaseDefaultFilter("2026-12")).toEqual({
      dateRanges: { caseDate: { from: "2026-12-01", to: "2026-12-31" } },
      columnOperators: {
        statusName: { operator: "not_equals", value: "Phiếu hủy" },
      },
    });
    expect(caseMonthRange("2028-02").to).toBe("2028-02-29");
  });

  it("tháng hiện tại tính theo múi giờ cài đặt: 17:00 UTC 31/12 là 01/01 ở Việt Nam", () => {
    useV2UiSettingsStore.setState({ timezone: "Asia/Ho_Chi_Minh" });
    expect(currentCaseMonth(new Date("2026-12-31T16:59:00Z"))).toBe("2026-12");
    expect(currentCaseMonth(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01");
  });

  it("chỉ nhận đúng điều kiện trừ Phiếu hủy", () => {
    const { NOT_EQUALS, EQUALS } = TextFilterOperator;
    const check = (operator: TextFilterOperator, value: string) =>
      isExcludeCancelledFilter({ operator, value });
    expect(check(NOT_EQUALS, "Phiếu hủy")).toBe(true);
    expect(check(EQUALS, "Phiếu hủy")).toBe(false);
    expect(check(NOT_EQUALS, "Báo giá")).toBe(false);
    expect(isExcludeCancelledFilter(undefined)).toBe(false);
  });
});
