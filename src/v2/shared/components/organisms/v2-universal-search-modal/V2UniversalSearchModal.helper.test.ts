import { describe, it, expect } from "vitest";
import { Boxes, Shield, Users } from "lucide-react";
import {
  appendIntentSearchItems,
  flattenNavSectionsToSearchItems,
  mergeOpenTabsFirst,
} from "./V2UniversalSearchModal.helper";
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

describe("flattenNavSectionsToSearchItems", () => {
  it("làm phẳng section, group cha và leaf items V1/V2 thành V2SearchItem", () => {
    const items = flattenNavSectionsToSearchItems([
      {
        id: "sec-garage",
        label: "GARAGE",
        items: [
          {
            id: "garage-cases-legacy",
            label: "Hoạt động garage",
            icon: Boxes,
            href: "/garage-cases",
          },
          {
            id: "garage-stock-vouchers",
            label: "Chứng từ kho Garage",
            icon: Boxes,
            href: "/garage-stock-vouchers",
            isV2: true,
          },
        ],
      },
      {
        id: "sec-settings",
        label: "HỆ THỐNG",
        items: [
          {
            id: "sub-access",
            label: "Quản lý truy cập",
            icon: Shield,
            href: "/erp-users",
            children: [
              {
                id: "audit-logs-v2",
                label: "Nhật ký hoạt động (v2)",
                icon: Users,
                href: "/audit-logs-v2",
                isV2: true,
              },
            ],
          },
        ],
      },
    ]);

    expect(items.map((i) => i.id)).toEqual([
      "garage-cases-legacy",
      "garage-stock-vouchers",
      "audit-logs-v2",
    ]);
    expect(items[0].category).toBe("Garage");
    expect(items[2]).toMatchObject({
      id: "audit-logs-v2",
      title: "Nhật ký hoạt động (v2)",
      category: "Hệ thống",
      group: "Quản lý truy cập",
    });
  });
});

describe("appendIntentSearchItems", () => {
  const intents = [
    {
      group: "accounting",
      intentId: "payment-request",
      question: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
      keywords: ["đề nghị thanh toán"],
      category: "Kế toán",
    },
  ];

  it("xếp câu Tôi muốn sau menu, mang đủ thông tin để mở trang quy trình", () => {
    const merged = appendIntentSearchItems(
      mergeOpenTabsFirst([], menu),
      intents,
    );
    expect(merged.map((i) => i.section)).toEqual([
      "menu",
      "menu",
      "menu",
      "intent",
    ]);
    expect(merged[3]).toMatchObject({
      id: "intent:accounting:payment-request",
      title: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
      category: "Kế toán",
      keywords: ["đề nghị thanh toán"],
      processGroup: "accounting",
      intentId: "payment-request",
    });
  });

  it("không có câu nào thì giữ nguyên danh sách", () => {
    expect(appendIntentSearchItems(menu, [])).toEqual(menu);
  });
});
