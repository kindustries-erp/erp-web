import { afterEach, describe, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";

describe("URL khi đăng xuất / hết phiên", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("đăng xuất chủ động đưa URL về /", async () => {
    window.history.replaceState(null, "", "/users-management");
    useAuthStore.setState({ refreshToken: null });
    await useAuthStore.getState().logoutAction();
    expect(window.location.pathname).toBe("/");
  });

  it("hết phiên (clearAuth) giữ nguyên URL để quay lại", () => {
    window.history.replaceState(null, "", "/users-management");
    useAuthStore.getState().clearAuth();
    expect(window.location.pathname).toBe("/users-management");
  });
});
