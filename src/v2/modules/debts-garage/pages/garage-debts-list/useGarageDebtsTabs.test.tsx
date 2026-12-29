import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GARAGE_DEBTS_SCOPE_PARAM } from "./garageDebtsList.config";
import { useGarageDebtsListPage } from "./GarageDebtsListPage.hook";
import { useGarageDebtsTabs } from "./useGarageDebtsTabs";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

beforeEach(() => {
  window.history.replaceState(null, "", "/cashflow-garage");
  window.sessionStorage.clear();
});

describe("useGarageDebtsListPage: phạm vi nằm trên URL", () => {
  it("mặc định còn nợ, chọn Tất cả ghi ?debts.scope=all và sống qua mount lại", () => {
    const first = renderHook(() => useGarageDebtsListPage(), { wrapper });
    expect(first.result.current.scope).toBe("outstanding");
    act(() => first.result.current.setScope("all"));
    expect(window.location.search).toBe(`?${GARAGE_DEBTS_SCOPE_PARAM}=all`);
    first.unmount();
    const second = renderHook(() => useGarageDebtsListPage(), { wrapper });
    expect(second.result.current.scope).toBe("all");
    act(() => second.result.current.setScope("outstanding"));
    expect(window.location.search).toBe("");
  });

  it("onOpenVoucher của trang chủ quản được gọi, drawer riêng không mở", () => {
    const onOpenVoucher = vi.fn();
    const { result } = renderHook(
      () => useGarageDebtsListPage({ onOpenVoucher }),
      { wrapper },
    );
    const draft = { mode: "view", recordId: "v1" } as never;
    act(() => result.current.openVoucher(draft));
    expect(onOpenVoucher).toHaveBeenCalledWith(draft);
    expect(result.current.voucherDrawer).toBeNull();
  });
});

describe("useGarageDebtsTabs", () => {
  it("dựng 2 tab bảng receivable, payable và khối tổng quan", () => {
    const { result } = renderHook(
      () =>
        useGarageDebtsTabs({ activeKey: "receivable", onOpenVoucher: vi.fn() }),
      { wrapper },
    );
    expect(result.current.tabs.map((tab) => tab.key)).toEqual([
      "receivable",
      "payable",
    ]);
    expect(result.current.overviewSection).toBeTruthy();
  });

  it("nút công nợ chỉ có khi tab đang mở là tab công nợ", () => {
    const hook = (activeKey: string) =>
      renderHook(
        () => useGarageDebtsTabs({ activeKey, onOpenVoucher: vi.fn() }),
        { wrapper },
      ).result.current;
    expect(hook("payable").actions).not.toBeNull();
    expect(hook("debts-overview").actions).not.toBeNull();
    expect(hook("vouchers").actions).toBeNull();
    expect(hook("overview").actions).toBeNull();
  });

  it("tab Phải thu có toolbar.viewModes cho Xem theo (xe, khách, đối tượng, tháng)", () => {
    const { result } = renderHook(
      () =>
        useGarageDebtsTabs({ activeKey: "receivable", onOpenVoucher: vi.fn() }),
      { wrapper },
    );
    const receivable = result.current.tabs.find((t) => t.key === "receivable");
    expect(receivable?.kind).toBe("list");
    if (receivable?.kind === "list") {
      expect(
        receivable.table.toolbar?.viewModes?.items.map((i) => i.key),
      ).toEqual(["vehicle", "customer", "party", "month"]);
      expect(receivable.table.toolbar?.viewModes?.activeKey).toBe("vehicle");
    }
  });

  it("đang xem theo Tháng: chỉ Phải thu đổi cột; Phải trả và Tổng quan vẫn theo Xe", () => {
    window.history.replaceState(null, "", "/cashflow-garage?groupBy=month");
    const { result } = renderHook(
      () => ({
        page: useGarageDebtsListPage(),
        tabs: useGarageDebtsTabs({
          activeKey: "receivable",
          onOpenVoucher: vi.fn(),
        }).tabs,
      }),
      { wrapper },
    );
    const [receivable, payable] = result.current.tabs;
    if (receivable.kind !== "list" || payable.kind !== "list") {
      throw new Error("Tab công nợ phải là bảng");
    }
    expect(receivable.table.toolbar?.viewModes?.activeKey).toBe("month");
    expect(receivable.table.columns.map((c) => c.key)).toEqual([
      "groupLabel",
      "caseCount",
      "totalAmount",
      "paidAmount",
      "balanceAmount",
      "invoiceStatus",
    ]);
    expect(receivable.table.tableId).not.toBe(payable.table.tableId);
    expect(payable.table.toolbar?.viewModes?.activeKey).toBe("vehicle");
    expect(payable.table.toolbar?.viewModes?.items.map((i) => i.key)).toEqual([
      "vehicle",
      "customer",
      "party",
    ]);
    expect(payable.table.columns.map((c) => c.key)).toContain("customerNames");
    expect(result.current.page.sharedGroupBy).toBe("vehicle");
  });
});
