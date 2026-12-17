import { afterEach, describe, expect, it } from "vitest";
import {
  selectCanImpersonate,
  useAuthStore,
} from "@/modules/auth/domain/authStore";
import { canImpersonateUser } from "./userRules";

const signInAs = (email: string) =>
  useAuthStore.setState({
    profile: { id: "me", email, status: "ACTIVE" },
    employee: null,
    effectivePermissions: [],
  });

const allowed = () => selectCanImpersonate(useAuthStore.getState());

describe("quyền đăng nhập dưới quyền", () => {
  afterEach(() => useAuthStore.setState({ profile: null }));

  it.each(["admin@liouni.com", "admin-1@liouni.com", "Admin-1@Liouni.com"])(
    "%s được phép chỉ với profile (chưa cần bootstrap)",
    (email) => {
      signInAs(email);
      expect(allowed()).toBe(true);
    },
  );

  it("tài khoản thường hoặc chưa đăng nhập thì không", () => {
    expect(allowed()).toBe(false);
    signInAs("user@liouni.com");
    expect(allowed()).toBe(false);
  });

  it("đích phải ACTIVE và không phải tài khoản admin", () => {
    signInAs("admin-1@liouni.com");
    const target = (email: string, status = "ACTIVE") =>
      canImpersonateUser(allowed(), { email, status } as never);
    expect(target("user@liouni.com")).toBe(true);
    expect(target("admin@liouni.com")).toBe(false);
    expect(target("admin-2@liouni.com")).toBe(false);
    expect(target("user@liouni.com", "INACTIVE")).toBe(false);
  });
});
