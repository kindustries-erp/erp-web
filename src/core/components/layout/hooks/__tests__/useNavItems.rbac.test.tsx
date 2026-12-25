import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useNavItems } from "../useNavItems";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import { ErpResource } from "@/modules/system/types/rbac";

vi.mock("@/shared/hooks/useHasPermission", () => ({
  useHasPermission: vi.fn(),
}));

const mockAuthState = vi.hoisted(() => ({
  employee: { email: "garage@greenwayauto.vn" },
  impersonation: null as { active: boolean } | null,
  effectivePermissions: [] as { collection: string; actions: string[] }[],
}));

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: () => mockAuthState,
}));

vi.mock("@/core/i18n", () => ({
  useT: () => (k: string, fallback?: string) => fallback ?? k,
}));

describe("useNavItems RBAC Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.impersonation = null;
    mockAuthState.effectivePermissions = [];
  });

  it("Trang chủ theo cùng quy tắc với menu", () => {
    vi.mocked(useHasPermission).mockReturnValue(false);
    const keys = () =>
      renderHook(() => useNavItems()).result.current.map((item) => item.key);
    expect(keys()).not.toContain("home");

    mockAuthState.effectivePermissions = [
      { collection: ErpResource.GARAGE, actions: ["read"] },
    ];
    expect(keys()[0]).toBe("home");
  });

  it("excludes dashboard and attachments when user lacks permissions", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      if (resource === ErpResource.GARAGE) return true;
      return false;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).not.toContain("dashboard");
    expect(keys).not.toContain("file-attachments");
    expect(keys).toContain("garage-cases-legacy");
    expect(keys).toContain("garage-debts-legacy");
    expect(keys).toContain("garage-opex-legacy");
    expect(keys).not.toContain("garage-cashflow-legacy");

    const casesItem = result.current.find(
      (item) => item.key === "garage-cases-legacy",
    );
    expect(casesItem?.group).toBeUndefined();
    expect(casesItem?.section).toBe("GARAGE");
  });

  it("includes standalone garage-cashflow when user has GARAGE_CASHFLOW permission", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      if (resource === ErpResource.GARAGE_CASHFLOW) return true;
      return false;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("garage-cashflow-legacy");
    const cashflowItem = result.current.find(
      (item) => item.key === "garage-cashflow-legacy",
    );
    expect(cashflowItem?.keywords).toContain("thu chi xưởng");
    expect(cashflowItem?.keywords).toContain("dong tien xuong");
    expect(cashflowItem?.keywords).toContain("thu chi garage");
  });

  it("includes dashboard and attachments when user has permissions", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      if (resource === ErpResource.DASHBOARD) return true;
      if (resource === ErpResource.ATTACHMENTS) return true;
      return false;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("dashboard");
    expect(keys).toContain("file-attachments");
  });

  it("includes garage-procurement when user has GARAGE_PROCUREMENT_REQUESTS permission", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      if (resource === ErpResource.GARAGE_PROCUREMENT_REQUESTS) return true;
      return false;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("garage-procurement");
    const prItem = result.current.find(
      (item) => item.key === "garage-procurement",
    );
    expect(prItem?.section).toBe("GARAGE");
    expect(prItem?.keywords).toContain("de nghi mua hang garage");
    expect(prItem?.keywords).toContain("pr garage");
  });

  it("arranges garage items in order: cases, cashflow, debts, opex, procurement", () => {
    vi.mocked(useHasPermission).mockReturnValue(true);

    const { result } = renderHook(() => useNavItems());
    const garageKeys = result.current
      .filter((item) => item.section === "GARAGE")
      .map((item) => item.key);

    expect(garageKeys).toEqual([
      "garage-cases-legacy",
      "garage-cashflow-legacy",
      "garage-debts-legacy",
      "garage-opex-legacy",
      "garage-procurement",
    ]);
  });

  it("includes journal-entry only when user has JOURNAL_ENTRIES permission", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      return resource === ErpResource.JOURNAL_ENTRIES;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("journal-entries-finance");
    expect(keys).not.toContain("settings-accounts");
  });

  it("includes settings-accounts only when user has ACCOUNTING_CONFIGS permission", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      return resource === ErpResource.ACCOUNTING_CONFIGS;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("settings-accounts");
    expect(keys).not.toContain("journal-entries-finance");
  });

  it("excludes journal-entry and settings-accounts when user lacks permissions, but includes personal loans", () => {
    vi.mocked(useHasPermission).mockImplementation((resource) => {
      return resource === ErpResource.INVOICES;
    });

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).toContain("erp-invoices");
    expect(keys).not.toContain("journal-entries-finance");
    expect(keys).not.toContain("settings-accounts");
    expect(keys).toContain("loans");
  });

  it("hides personal loans in search items when impersonating", () => {
    mockAuthState.impersonation = { active: true };
    vi.mocked(useHasPermission).mockReturnValue(true);

    const { result } = renderHook(() => useNavItems());
    const keys = result.current.map((item) => item.key);

    expect(keys).not.toContain("loans");
  });
});
