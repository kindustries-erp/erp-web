import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { V2SidebarItem } from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2ShellNavSections } from "./useV2ShellNavSections";

interface MockAuthState {
  employee: { email: string } | null;
  effectivePermissions: Array<{ collection: string; actions: string[] }>;
  impersonation: { active: boolean } | null;
}

const mockAuthState: MockAuthState = {
  employee: { email: "user@example.com" },
  effectivePermissions: [],
  impersonation: null,
};

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: MockAuthState) => unknown) =>
    selector(mockAuthState),
}));

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: "vi",
  }),
}));

function flattenIds(items: V2SidebarItem[]): string[] {
  return items.flatMap((it) =>
    it.children ? [it.id, ...flattenIds(it.children)] : [it.id],
  );
}

describe("useV2ShellNavSections", () => {
  beforeEach(() => {
    mockAuthState.employee = { email: "user@example.com" };
    mockAuthState.effectivePermissions = [];
    mockAuthState.impersonation = null;
  });

  it("shows only sec-personal (loans) when user has no RBAC permissions", () => {
    const { result } = renderHook(() => useV2ShellNavSections());
    expect(result.current.map((s) => s.id)).toEqual(["sec-personal"]);
    expect(result.current[0].label).toBe("CÁ NHÂN");
    expect(result.current[0].items.map((i) => i.id)).toEqual([
      "loans",
      "spreadsheet-personal",
    ]);
  });

  it("hides sec-personal completely when impersonating another user", () => {
    mockAuthState.impersonation = { active: true };
    const { result } = renderHook(() => useV2ShellNavSections());
    expect(result.current).toEqual([]);
  });

  it("hides adminOnly (v2) and restricted items for non-admin email even with wildcard permissions", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.SUPER_ADMIN, actions: [V2ErpAction.ALL] },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));

    expect(ids).not.toContain("dashboard");
    expect(ids).toContain("garage-cases-legacy");
    expect(ids).toContain("users-management");
    expect(ids).toContain("permission");
    expect(ids).toContain("erp-activity-logs");

    expect(ids).not.toContain("admin-dashboard-v2");
    expect(ids).not.toContain("customers-v2");
    expect(ids).not.toContain("suppliers-v2");
    expect(ids).not.toContain("invoices-v2");
    expect(ids).not.toContain("audit-logs-v2");
    expect(ids).toContain("cases-garage");
    expect(ids).not.toContain("opex");
    expect(ids).not.toContain("email-inbox");
  });

  it("shows adminOnly items for admin@liouni.com only when resource permission is also granted", () => {
    mockAuthState.employee = { email: "admin@liouni.com" };
    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.GARAGE_WORKSHOP,
        actions: [V2ErpAction.READ],
      },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));

    // Tiến độ xưởng đã gộp vào garage-cases-v2 (tab), không còn mục đứng riêng
    expect(ids).not.toContain("garage-workshop-progress");
    expect(ids).not.toContain("cases-garage");

    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    const { result: withGarage } = renderHook(() => useV2ShellNavSections());
    const withGarageIds = withGarage.current.flatMap((s) =>
      flattenIds(s.items),
    );
    expect(withGarageIds).toContain("cases-garage");
  });

  it("shows adminOnly items for admin-*@liouni.com when resource permission is granted", () => {
    mockAuthState.employee = { email: "admin-son@liouni.com" };
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));
    expect(ids).toContain("cases-garage");
  });

  it("đặt Trang chủ đầu menu khi có trang được phép, kể cả khi đăng nhập hộ", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    mockAuthState.impersonation = { active: true };
    const { result } = renderHook(() => useV2ShellNavSections());
    expect(result.current[0].items[0]).toMatchObject({
      id: "home",
      label: "Trang chủ",
      href: "/",
    });
  });

  it("builds sub-access-control and sub-general-settings groups with filtered children", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.ADMIN_USERS, actions: [V2ErpAction.READ] },
      { collection: V2ErpResource.SYS_TAGS, actions: [V2ErpAction.READ] },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const settings = result.current.find((s) => s.id === "sec-settings");
    expect(settings).toBeDefined();

    const accessGroup = settings?.items.find(
      (i) => i.id === "sub-access-control",
    );
    expect(accessGroup?.children?.map((c) => c.id)).toEqual(["permission"]);
    expect(accessGroup?.href).toBe("/permission");

    const generalGroup = settings?.items.find(
      (i) => i.id === "sub-general-settings",
    );
    expect(generalGroup?.children?.map((c) => c.id)).toEqual([
      "settings-branch",
      "sys-tags",
      "custom-fields",
    ]);
  });

  it("requires MANAGE action for users-management", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.ADMIN_USERS, actions: [V2ErpAction.READ] },
    ];
    const { result: readOnly } = renderHook(() => useV2ShellNavSections());
    expect(readOnly.current.flatMap((s) => flattenIds(s.items))).not.toContain(
      "users-management",
    );

    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.ADMIN_USERS,
        actions: [V2ErpAction.MANAGE],
      },
    ];
    const { result: withManage } = renderHook(() => useV2ShellNavSections());
    expect(withManage.current.flatMap((s) => flattenIds(s.items))).toContain(
      "users-management",
    );
  });

  it("Chi phí vận hành Garage: ẩn với người mở được Kế toán Garage, còn lại vẫn có mục riêng", () => {
    mockAuthState.employee = { email: "ai-test-tao@example.com" };
    const garageIds = () => {
      const { result } = renderHook(() => useV2ShellNavSections());
      return flattenIds(
        result.current.find((s) => s.id === "sec-garage")?.items ?? [],
      );
    };
    mockAuthState.effectivePermissions = [
      { collection: "garage", actions: ["read"] },
    ];
    expect(garageIds()).toContain("garage-opex");
    mockAuthState.effectivePermissions = [
      { collection: "garage", actions: ["read"] },
      { collection: "garage_cashflow", actions: ["read"] },
    ];
    expect(garageIds()).toContain("cashflow-garage");
    expect(garageIds()).not.toContain("garage-opex");
  });

  it("marks V2 garage pages with isV2 while keeping V1 garage pages unmarked", () => {
    mockAuthState.employee = { email: "admin@liouni.com" };
    mockAuthState.effectivePermissions = [{ collection: "*", actions: ["*"] }];
    const { result } = renderHook(() => useV2ShellNavSections());
    const garage = result.current.find((s) => s.id === "sec-garage");
    const v1Ids = garage?.items.filter((i) => !i.isV2).map((i) => i.id);
    const v2Ids = garage?.items.filter((i) => i.isV2).map((i) => i.id);

    expect(v1Ids).toEqual([
      "garage-cases-legacy",
      "garage-cashflow-legacy",
      "garage-debts-legacy",
      "garage-opex-legacy",
    ]);
    expect(v2Ids).toEqual([
      "cases-garage",
      "garage-customer-profiles",
      "garage-customer-care",
      "cashflow-garage",
      "garage-procurement",
      "garage-stock-vouchers",
      "garage-stock-balances",
      "garage-items",
    ]);
  });

  it("shows garage-customer-profiles to non-admin users with garage_customers:read only", () => {
    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.GARAGE_CUSTOMERS,
        actions: [V2ErpAction.READ],
      },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));
    expect(ids).toContain("garage-customer-profiles");
    expect(ids).not.toContain("garage-customer-care");

    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    const { result: withoutPermission } = renderHook(() =>
      useV2ShellNavSections(),
    );
    expect(
      withoutPermission.current.flatMap((s) => flattenIds(s.items)),
    ).not.toContain("garage-customer-profiles");
  });

  it("nhóm Kế toán mang processGroup; người không có trang nào trong nhóm thì không có lối vào", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.INVOICES, actions: [V2ErpAction.READ] },
    ];
    const withAccess = renderHook(() => useV2ShellNavSections());
    const accounting = withAccess.result.current.find(
      (s) => s.id === "sec-accounting",
    );
    expect(accounting?.processGroup).toBe("accounting");
    expect(
      withAccess.result.current
        .filter((s) => s.id !== "sec-accounting")
        .every((s) => s.processGroup === undefined),
    ).toBe(true);

    mockAuthState.effectivePermissions = [];
    const noAccess = renderHook(() => useV2ShellNavSections());
    expect(
      noAccess.result.current.some((s) => s.processGroup === "accounting"),
    ).toBe(false);
  });
});
