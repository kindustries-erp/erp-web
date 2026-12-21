import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useAppStore } from "./appStore";
import { useEnsureActiveTab } from "./useEnsureActiveTab";

const PERMISSIONS = [{ collection: "*", actions: ["*"] }];

const activePage = () => {
  const { openTabs, currentInstanceId } = useAppStore.getState();
  return openTabs.find((t) => t.instanceId === currentInstanceId)?.pageKey;
};

const setPermissions = (perms: unknown[]) =>
  useAuthStore.setState({ effectivePermissions: perms as never });

describe("useEnsureActiveTab", () => {
  beforeEach(() => {
    useAppStore.getState().logout();
    setPermissions([]);
  });

  afterEach(() => window.history.replaceState(null, "", "/"));

  it("đăng xuất rồi đăng nhập lại ở /users-management thì mở lại đúng trang", () => {
    window.history.replaceState(null, "", "/users-management");
    renderHook(() => useEnsureActiveTab());
    expect(activePage()).toBeUndefined();

    act(() => useAppStore.getState().login());
    expect(activePage()).toBe("users-management");

    // hết phiên: tab bị xoá, URL giữ nguyên, đăng nhập lại
    act(() => useAppStore.getState().logout());
    act(() => useAppStore.getState().login());
    expect(activePage()).toBe("users-management");
    expect(window.location.pathname).toBe("/users-management");
  });

  it("URL lạ thì không mở tab (giữ 404)", () => {
    window.history.replaceState(null, "", "/khong-ton-tai");
    renderHook(() => useEnsureActiveTab());
    act(() => useAppStore.getState().login());
    expect(activePage()).toBeUndefined();
    expect(window.location.pathname).toBe("/khong-ton-tai");
  });

  it.each(["/", "/login", "/dashboard"])(
    "ở %s thì đợi quyền rồi mở trang chủ (/) mà không thêm tab home",
    (path) => {
      window.history.replaceState(null, "", path);
      renderHook(() => useEnsureActiveTab());
      act(() => useAppStore.getState().login());
      expect(activePage()).toBeUndefined();

      act(() => setPermissions(PERMISSIONS));
      expect(useAppStore.getState().currentPage).toBe("home");
      expect(activePage()).toBeUndefined();
      expect(window.location.pathname).toBe("/");
    },
  );

  it("đang có tab active thì không đổi gì", () => {
    window.history.replaceState(null, "", "/users-management");
    act(() => {
      useAppStore.getState().login();
      useAppStore.getState().resetTabsToDefault("garage-cases-legacy", false);
    });
    renderHook(() => useEnsureActiveTab());
    expect(activePage()).toBe("garage-cases-legacy");
  });
});
