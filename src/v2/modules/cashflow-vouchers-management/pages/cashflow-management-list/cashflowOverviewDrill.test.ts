import { describe, expect, it, vi } from "vitest";
import { V2_BLANK_VALUE } from "@/v2/shared/types/v2-table";
import {
  CASHFLOW_MANAGEMENT_TABS as TABS,
  defaultCashflowTab,
} from "./cashflowManagementList.config";
import { buildCashflowOverviewHandlers } from "./cashflowOverviewDrill";

const inPeriod = { periodDate: { from: "2026-12-01", to: "2026-12-31" } };
const setup = (tabs = TABS) => {
  const drill = vi.fn();
  return {
    drill,
    on: buildCashflowOverviewHandlers(tabs, drill, vi.fn(), inPeriod),
  };
};

describe("buildCashflowOverviewHandlers", () => {
  it("bấm tháng lọc trọn tháng và bỏ tài khoản đang lọc", () => {
    const { drill, on } = setup();
    on.onOpenMonth("2026-11");
    expect(drill).toHaveBeenCalledWith(
      "bank",
      { dateRanges: { periodDate: { from: "2026-11-01", to: "2026-11-30" } } },
      { bankAccount: null },
    );
  });

  it("chỉ có quyền sổ quỹ thì mở sổ quỹ", () => {
    const { drill, on } = setup([TABS[1]]);
    on.onOpenMonth("2026-11");
    expect(drill.mock.calls[0][0]).toBe("cash");
  });

  it("mục đích lọc đúng chiều tiền; chưa phân loại lọc ô trống", () => {
    const { drill, on } = setup();
    on.onOpenPurpose("OUT", "SALARY");
    on.onOpenPurpose("IN", null);
    const [out, blank] = drill.mock.calls.map((call) => call[1]);
    expect(out.columnFilters).toEqual({ cashflowPurpose: ["SALARY"] });
    expect(blank.columnFilters).toEqual({ cashflowPurpose: [V2_BLANK_VALUE] });
    expect(out.columnOperators.signedAmount.operator).not.toBe(
      blank.columnOperators.signedAmount.operator,
    );
  });

  it("tài khoản mở đúng nguồn, lọc đúng tài khoản trong kỳ", () => {
    const { drill, on } = setup();
    on.onOpenAccount({
      id: "c1",
      sourceType: "CASH",
      name: "Quỹ",
      accountNumber: null,
      balance: 1,
    });
    expect(drill).toHaveBeenCalledWith(
      "cash",
      { dateRanges: inPeriod },
      { cashBook: "c1" },
    );
  });
});

describe("defaultCashflowTab", () => {
  const of = (search: string) =>
    defaultCashflowTab(new URLSearchParams(search));

  it("link cũ có tài khoản hoặc bộ lọc bảng vẫn mở đúng bảng", () => {
    expect(of("bankAccount=a1")).toBe("bank");
    expect(of("cashBook=c1")).toBe("cash");
    expect(of("cash.q=thu")).toBe("cash");
  });

  it("còn lại mở Tổng quan", () => {
    expect(of("")).toBe("overview");
    expect(of("open=v1")).toBe("overview");
  });
});
