import { describe, it, expect } from "vitest";
import { mergeOpenTabsFirst } from "./V2UniversalSearchModal.helper";
import type {
  V2OpenTabItem,
  V2SearchItem,
} from "./V2UniversalSearchModal.type";

const menu: V2SearchItem[] = [
  { id: "dashboard", title: "Tổng quan" },
  { id: "sales-orders", title: "Đơn bán hàng" },
  { id: "customers", title: "Khách hàng" },
];

function tab(overrides: Partial<V2OpenTabItem> & { pageKey: string }) {
  return {
    id: overrides.pageKey,
    title: overrides.pageKey,
    instanceId: overrides.pageKey,
    isActive: false,
    isPinned: false,
    ...overrides,
  } as V2OpenTabItem;
}

describe("mergeOpenTabsFirst", () => {
  it("đặt tab ghim trước, rồi tab đang xem, rồi theo lastActiveAt giảm dần", () => {
    const openTabs = [
      tab({ pageKey: "customers", lastActiveAt: 100 }),
      tab({ pageKey: "sales-orders", lastActiveAt: 300 }),
      tab({ pageKey: "dashboard", isPinned: true, lastActiveAt: 50 }),
      tab({ pageKey: "customers-2", isActive: true, lastActiveAt: 200 }),
    ];

    const result = mergeOpenTabsFirst(openTabs, []);
    const order = result.map((item) => item.instanceId);

    expect(order).toEqual([
      "dashboard",
      "customers-2",
      "sales-orders",
      "customers",
    ]);
  });

  it("gắn section open-tab cho tab và menu cho mục menu", () => {
    const result = mergeOpenTabsFirst(
      [tab({ pageKey: "sales-orders", lastActiveAt: 1 })],
      menu,
    );

    expect(result[0].section).toBe("open-tab");
    expect(result.slice(1).every((item) => item.section === "menu")).toBe(true);
  });

  it("ẩn mục menu có cùng pageKey với tab đang mở, giữ các mục khác", () => {
    const result = mergeOpenTabsFirst(
      [tab({ pageKey: "sales-orders", lastActiveAt: 1 })],
      menu,
    );

    const menuIds = result
      .filter((item) => item.section === "menu")
      .map((item) => item.id);

    expect(menuIds).toEqual(["dashboard", "customers"]);
  });

  it("giữ hai instance cùng pageKey (__2) và ẩn mục menu của trang đó", () => {
    const openTabs = [
      tab({
        pageKey: "sales-orders",
        instanceId: "sales-orders",
        lastActiveAt: 1,
      }),
      tab({
        pageKey: "sales-orders",
        instanceId: "sales-orders__2",
        lastActiveAt: 2,
      }),
    ];

    const result = mergeOpenTabsFirst(openTabs, menu);
    const tabIds = result
      .filter((item) => item.section === "open-tab")
      .map((item) => item.instanceId);

    expect(tabIds).toEqual(["sales-orders__2", "sales-orders"]);
    expect(
      result.some(
        (item) => item.id === "sales-orders" && item.section === "menu",
      ),
    ).toBe(false);
  });

  it("coi lastActiveAt thiếu là 0 và không lỗi", () => {
    const openTabs = [
      tab({ pageKey: "customers" }),
      tab({ pageKey: "dashboard", lastActiveAt: 10 }),
    ];

    const result = mergeOpenTabsFirst(openTabs, []);

    expect(result.map((item) => item.instanceId)).toEqual([
      "dashboard",
      "customers",
    ]);
  });

  it("trả về đúng mục menu khi không có tab nào đang mở", () => {
    const result = mergeOpenTabsFirst([], menu);

    expect(result).toHaveLength(menu.length);
    expect(result.every((item) => item.section === "menu")).toBe(true);
  });

  it("không thay đổi mảng đầu vào", () => {
    const openTabs = [
      tab({ pageKey: "customers", lastActiveAt: 1 }),
      tab({ pageKey: "dashboard", lastActiveAt: 2 }),
    ];
    const snapshot = openTabs.map((item) => item.instanceId);

    mergeOpenTabsFirst(openTabs, menu);

    expect(openTabs.map((item) => item.instanceId)).toEqual(snapshot);
    expect(menu[0].section).toBeUndefined();
  });
});
