import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { V2SidebarItem } from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2ShellNavSections } from "./useV2ShellNavSections";

interface MockAuthState {
  employee: { email: string } | null;
  effectivePermissions: Array<{
    collection: string;
    actions: string[];
    branchIds?: string[];
  }>;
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

/** Danh sách chi nhánh mà hook tải khi người dùng có quyền bị giới hạn chi nhánh. */
const branchList: { data: unknown } = {
  data: [
    {
      id: "id-pq",
      code: "PQ",
      name: "Phổ Quang",
      branchNo: "01",
      unitKeys: ["garage"],
    },
    {
      id: "id-dt",
      code: "ĐT",
      name: "Đào Trí",
      branchNo: "02",
      unitKeys: ["dao-tri"],
    },
  ],
};
vi.mock("@tanstack/react-query", () => ({
  useQuery: (options: { enabled?: boolean }) =>
    options.enabled ? branchList : { data: undefined },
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
      "my-payslips",
      "loans",
      "spreadsheet-personal",
    ]);
  });

  it("hides sec-personal completely when impersonating another user", () => {
    mockAuthState.impersonation = { active: true };
    const { result } = renderHook(() => useV2ShellNavSections());
    expect(result.current).toEqual([]);
  });

  it("hides adminOnly and restricted items for non-admin email even with wildcard permissions", () => {
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.SUPER_ADMIN, actions: [V2ErpAction.ALL] },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));

    expect(ids).not.toContain("dashboard");
    for (const legacy of [
      "garage-cases-legacy",
      "garage-cashflow-legacy",
      "garage-opex-legacy",
      "garage-debts-legacy",
      "cashflow-legacy",
    ])
      expect(ids).not.toContain(legacy);
    expect(ids).toContain("users-management");
    expect(ids).toContain("permission");
    expect(ids).toContain("erp-activity-logs");

    expect(ids).not.toContain("admin-dashboard-v2");
    expect(ids).not.toContain("customers-v2");
    expect(ids).not.toContain("suppliers-v2");
    expect(ids).not.toContain("invoices-finance");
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

  it.each([
    ["user@example.com", ["Khách hàng", "Nhật ký hoạt động", "Hóa đơn"]],
    [
      "admin@liouni.com",
      ["Khách hàng (cũ)", "Nhật ký hoạt động (cũ)", "Hóa đơn (legacy)"],
    ],
  ])("trang cũ trùng tên trang V2, %s thấy nhãn %j", (email, labels) => {
    mockAuthState.employee = { email };
    mockAuthState.effectivePermissions = [
      { collection: V2ErpResource.SUPER_ADMIN, actions: [V2ErpAction.ALL] },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const all = result.current
      .flatMap((s) => s.items)
      .flatMap((i) => [i, ...(i.children ?? [])]);
    const labelOf = (id: string) => all.find((i) => i.id === id)?.label;
    expect([
      labelOf("erp-customers"),
      labelOf("erp-activity-logs"),
      labelOf("erp-invoices"),
    ]).toEqual(labels);
    expect(all.filter((i) => /\(v2\)/i.test(String(i.label)))).toEqual([]);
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

  it("Chi phí vận hành Garage: ẩn với người mở được Thu chi & công nợ, còn lại vẫn có mục riêng", () => {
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

  it("Công nợ sổ cái của Garage: ẩn với người mở được Thu chi & công nợ; Đào Trí luôn còn", () => {
    mockAuthState.employee = { email: "ai-test-tao@example.com" };
    const idsWith = (collections: string[]) => {
      mockAuthState.effectivePermissions = collections.map((collection) => ({
        collection,
        actions: ["read"],
      }));
      const { result } = renderHook(() => useV2ShellNavSections());
      return result.current.flatMap((s) => flattenIds(s.items));
    };
    expect(idsWith(["invoices"])).toContain(
      "branch:garage:invoice-debts-finance",
    );
    const both = idsWith(["invoices", "garage_cashflow"]);
    expect(both).not.toContain("branch:garage:invoice-debts-finance");
    expect(both).toContain("branch:dao-tri:invoice-debts-finance");
  });

  it("marks V2 garage pages with isV2 while keeping V1 garage pages unmarked", () => {
    mockAuthState.employee = { email: "admin@liouni.com" };
    mockAuthState.effectivePermissions = [{ collection: "*", actions: ["*"] }];
    const { result } = renderHook(() => useV2ShellNavSections());
    const garage = result.current.find((s) => s.id === "sec-garage");
    // Menu Garage gom theo nhóm con; trang nằm trong `children` của từng nhóm.
    expect(garage?.items.map((i) => i.id)).toEqual([
      "sub-garage-service",
      "sub-garage-supply",
      "sub-garage-money",
      "sub-garage-books",
      "branch:garage:employees-management",
      "branch:garage:attendance-management",
      "branch:garage:payroll-finance",
      "branch:garage:social-insurance-finance",
    ]);
    const pages = (garage?.items ?? []).flatMap((i) => i.children ?? [i]);
    const v1Ids = pages.filter((i) => !i.isV2).map((i) => i.id);
    const isBranchItem = (id: string) => id.startsWith("branch:");
    const v2Ids = pages
      .filter((i) => i.isV2 && !isBranchItem(i.id))
      .map((i) => i.id);

    expect(v1Ids).toEqual([
      "garage-cases-legacy",
      "garage-cashflow-legacy",
      "garage-opex-legacy",
      "garage-debts-legacy",
    ]);
    expect(v2Ids).toEqual([
      "cases-garage",
      "garage-customer-profiles",
      "garage-customer-care",
      "garage-procurement",
      "garage-stock-vouchers",
      "garage-stock-balances",
      "garage-items",
      "cashflow-garage",
    ]);
    // Trang dùng chung bảng với kế toán tổng, mở kèm chi nhánh Phổ Quang.
    expect(pages.filter((i) => isBranchItem(i.id)).map((i) => i.href)).toEqual([
      "/procurement-orders-erp?branch=garage",
      "/cashflow-management?branch=garage",
      "/invoices-finance?branch=garage",
      "/journal-entries-finance?branch=garage",
      "/financial-statements-finance?branch=garage",
      "/fixed-assets-finance?branch=garage",
      "/employees-management?branch=garage",
      "/attendance-management?branch=garage",
      "/payroll-finance?branch=garage",
      "/social-insurance-finance?branch=garage",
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
        // Nhóm Đào Trí và Garage dùng chung trang Hóa đơn nên người có quyền hóa đơn cũng thấy hai nhóm này.
        .filter(
          (s) =>
            !["sec-accounting", "sec-vinfast", "sec-garage"].includes(s.id),
        )
        .every((s) => s.processGroup === undefined),
    ).toBe(true);

    mockAuthState.effectivePermissions = [];
    const noAccess = renderHook(() => useV2ShellNavSections());
    expect(
      noAccess.result.current.some((s) => s.processGroup === "accounting"),
    ).toBe(false);
  });

  it("người giới hạn Đào Trí không thấy mục chi nhánh Phổ Quang của nhóm Garage", () => {
    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.INVOICES,
        actions: [V2ErpAction.READ],
        branchIds: ["id-dt"],
      },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));
    expect(ids).toContain("branch:dao-tri:invoices-finance");
    expect(ids).not.toContain("branch:garage:invoices-finance");
    expect(result.current.some((s) => s.id === "sec-garage")).toBe(false);
  });

  it("nhóm Đào Trí có mục trang dùng chung kèm chi nhánh; kế toán tổng vẫn thấy mục bên Kế toán", () => {
    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.JOURNAL_ENTRIES,
        actions: [V2ErpAction.READ],
      },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const daoTri = result.current.find((s) => s.id === "sec-vinfast");
    expect(daoTri?.label).toBe("ĐÀO TRÍ");
    expect(flattenIds(daoTri?.items ?? [])).toEqual([
      "sub-vinfast-books",
      "branch:dao-tri:journal-entries-finance",
      "branch:dao-tri:financial-statements-finance",
    ]);
    expect(daoTri?.items[0].href).toBe(
      "/journal-entries-finance?branch=dao-tri",
    );
    const accounting = result.current.find((s) => s.id === "sec-accounting");
    expect(flattenIds(accounting?.items ?? [])).toContain(
      "journal-entries-finance",
    );
  });

  it("quyền bị giới hạn chi nhánh thì ẩn mục bên Kế toán, chỉ còn mục trong nhóm đơn vị", () => {
    mockAuthState.effectivePermissions = [
      {
        collection: V2ErpResource.JOURNAL_ENTRIES,
        actions: [V2ErpAction.READ],
        branchIds: ["id-dt"],
      },
      {
        collection: V2ErpResource.EMPLOYEES,
        actions: [V2ErpAction.READ],
        branchIds: ["id-dt"],
      },
    ];
    const { result } = renderHook(() => useV2ShellNavSections());
    const ids = result.current.flatMap((s) => flattenIds(s.items));
    expect(ids).toContain("branch:dao-tri:journal-entries-finance");
    expect(ids).toContain("branch:dao-tri:employees-management");
    expect(ids).not.toContain("journal-entries-finance");
    expect(ids).not.toContain("employees-management");
  });
});
