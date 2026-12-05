import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminOnlyRoute } from "./AdminOnlyRoute";

const auth = vi.hoisted(() => ({ email: "" }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (select: (s: unknown) => unknown) =>
    select({ profile: { email: auth.email } }),
}));

const TESTER = "tester@example.com";

const open = (email: string, devTestEmails?: string[]) => {
  auth.email = email;
  render(
    <AdminOnlyRoute fallback="khong-duoc-vao" devTestEmails={devTestEmails}>
      noi-dung
    </AdminOnlyRoute>,
  );
  return screen.queryByText("noi-dung") !== null;
};

describe("AdminOnlyRoute", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("admin vào được", () => {
    expect(open("admin@liouni.com")).toBe(true);
  });

  it("admin-*@liouni.com vào được", () => {
    expect(open("admin-son@liouni.com")).toBe(true);
  });

  it("người khác bị chặn và thấy fallback", () => {
    expect(open("user@example.com", [TESTER])).toBe(false);
    expect(screen.getByText("khong-duoc-vao")).toBeTruthy();
  });

  it("tài khoản thử vào được khi chạy dev và route cho phép", () => {
    vi.stubEnv("DEV", true);
    expect(open(TESTER, [TESTER])).toBe(true);
  });

  it("route không khai tài khoản thử thì vẫn chặn", () => {
    vi.stubEnv("DEV", true);
    expect(open(TESTER)).toBe(false);
  });

  it("bản build production chặn tài khoản thử", () => {
    vi.stubEnv("DEV", false);
    expect(open(TESTER, [TESTER])).toBe(false);
  });
});
