import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2BranchScopedPageFrame } from "./V2BranchScopedPageFrame";

const TESTER = "tester@example.com";
const auth = vi.hoisted(() => ({
  email: "",
  permissions: [] as { collection: string; actions: string[] }[],
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (select: (s: unknown) => unknown) =>
    select({
      profile: { email: auth.email },
      effectivePermissions: auth.permissions,
    }),
}));
vi.mock("@/v2/shared/components", () => ({
  V2PageBranchScope: (props: {
    collection?: string;
    canViewCompany?: boolean;
  }) => (
    <div data-testid="scope">
      {`${props.collection ?? "khong-khoa"}:${String(props.canViewCompany)}`}
    </div>
  ),
}));

const scopeOf = (pageKey: string, email: string) => {
  auth.email = email;
  render(
    <V2BranchScopedPageFrame pageKey={pageKey} devTestEmails={[TESTER]}>
      trang
    </V2BranchScopedPageFrame>,
  );
  return screen.getByTestId("scope").textContent;
};

describe("V2BranchScopedPageFrame", () => {
  beforeEach(() => {
    auth.email = "";
    auth.permissions = [];
  });

  it("Hóa đơn: chỉ admin và tài khoản kiểm thử được về bản toàn công ty", () => {
    expect(scopeOf("invoices-finance", "user@example.com")).toBe(
      "invoices:false",
    );
  });

  it.each(["admin@liouni.com", TESTER])("Hóa đơn: %s được về", (email) => {
    expect(scopeOf("invoices-finance", email)).toBe("invoices:true");
  });

  it("trang có bản toàn công ty mở theo quyền thì ai cũng được về", () => {
    expect(scopeOf("journal-entries-finance", "user@example.com")).toBe(
      "journal_entries:true",
    );
  });

  it.each([
    ["employees-management", "employees"],
    ["attendance-management", "attendance"],
    ["payroll-finance", "payroll"],
    ["social-insurance-finance", "social_insurance"],
  ])("%s: không ai có nút về toàn công ty, kể cả admin", (page, collection) => {
    expect(scopeOf(page, "admin@liouni.com")).toBe(`${collection}:false`);
  });

  it("Báo cáo tài chính: có nhật ký thì khóa theo nhật ký, không thì theo sao kê", () => {
    auth.permissions = [{ collection: "bank_statements", actions: ["read"] }];
    expect(scopeOf("financial-statements-finance", "user@example.com")).toBe(
      "bank_statements:true",
    );
    cleanup();
    auth.permissions.push({ collection: "journal_entries", actions: ["read"] });
    expect(scopeOf("financial-statements-finance", "user@example.com")).toBe(
      "journal_entries:true",
    );
  });

  it("trang không khai báo chi nhánh thì không khóa", () => {
    expect(scopeOf("home", "user@example.com")).toBe("khong-khoa:true");
  });
});
