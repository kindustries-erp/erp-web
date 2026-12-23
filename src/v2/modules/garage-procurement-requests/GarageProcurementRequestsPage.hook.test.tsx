import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import {
  useGarageProcurementActiveTab,
  useGarageProcurementListStates,
} from "./GarageProcurementRequestsPage.hook";

let currentSearch = "";
const updateParams = vi.fn();
const deepLink = vi.fn();

vi.mock("@/v2/shared/hooks/useV2SearchParams", () => ({
  useV2SearchParams: () => new URLSearchParams(currentSearch),
}));
vi.mock("@/v2/shared/utils/v2Url", () => ({
  updateV2SearchParams: (...args: unknown[]) => updateParams(...args),
}));
vi.mock("@/v2/core/procurement", () => ({
  getOrderStatusOptions: () => [],
  getRequestStatusOptions: () => [],
  useProcurementDeepLink: (...args: unknown[]) => deepLink(...args),
  useProcurementListTabState: () => ({}),
}));
vi.mock("./garageProcurementRequests.config", () => ({
  garageProcurementRequestsConfig: { id: "requests" },
  garageProcurementRequestsDisplay: {},
}));
vi.mock("../garage-procurement-orders/garageProcurementOrders.config", () => ({
  garageProcurementOrdersConfig: { id: "orders" },
  garageProcurementOrdersDisplay: {},
}));

describe("useGarageProcurementActiveTab", () => {
  beforeEach(() => {
    updateParams.mockClear();
  });

  it("lấy tab từ URL lúc mở trang", () => {
    currentSearch = "tab=orders";
    const { result } = renderHook(() =>
      useGarageProcurementActiveTab("requests"),
    );
    expect(result.current[0]).toBe("orders");
  });

  it("theo dõi URL: khi ?tab= đổi lúc đang mở trang thì chuyển tab theo", () => {
    currentSearch = "tab=requests";
    const { result, rerender } = renderHook(() =>
      useGarageProcurementActiveTab("orders"),
    );
    expect(result.current[0]).toBe("requests");

    currentSearch = "tab=orders";
    rerender();
    expect(result.current[0]).toBe("orders");
  });

  it("thiếu ?tab= thì đặt về requests trên URL", () => {
    currentSearch = "";
    renderHook(() => useGarageProcurementActiveTab("requests"));
    expect(updateParams).toHaveBeenCalledTimes(1);
  });

  it("tab không hợp lệ dùng mặc định", () => {
    currentSearch = "tab=xyz";
    const { result } = renderHook(() =>
      useGarageProcurementActiveTab("orders"),
    );
    expect(result.current[0]).toBe("orders");
  });
});

describe("useGarageProcurementListStates: link mở thẳng chứng từ", () => {
  const t = (_key: string, fallback: string) => fallback;
  const state = { openView: vi.fn() } as never;
  const enabledOf = (id: string) =>
    deepLink.mock.calls.find((call) => call[0].id === id)?.[2];

  beforeEach(() => deepLink.mockClear());

  it("?tab=orders&open= do danh sách đơn mua xử lý", () => {
    currentSearch = "tab=orders&open=po-1";
    renderHook(() => useGarageProcurementListStates(t, state, state));
    expect(enabledOf("orders")).toBe(true);
    expect(enabledOf("requests")).toBe(false);
  });

  it("?tab=requests hoặc thiếu tab do danh sách đề nghị xử lý", () => {
    for (const search of ["tab=requests&open=pr-1", "open=pr-1"]) {
      deepLink.mockClear();
      currentSearch = search;
      renderHook(() => useGarageProcurementListStates(t, state, state));
      expect(enabledOf("requests")).toBe(true);
      expect(enabledOf("orders")).toBe(false);
    }
  });
});
