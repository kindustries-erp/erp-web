import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmployeesManagementActions } from "./EmployeesManagementActions";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

const setup = (over: Partial<EmployeesManagementPageState>) => {
  const clearBranchScope = vi.fn();
  const state = {
    t: (key: string, fallback?: string) => fallback ?? key,
    canCreate: true,
    canUpdate: true,
    branchScope: { id: "b2", label: "ĐT · Đào Trí" },
    branchScopeLocked: false,
    clearBranchScope,
    ...over,
  } as unknown as EmployeesManagementPageState;
  render(<EmployeesManagementActions state={state} />);
  return {
    clearBranchScope,
    button: screen.queryByTestId("employees-branch-clear"),
  };
};

describe("EmployeesManagementActions", () => {
  it("xem theo chi nhánh và quyền toàn công ty thì có nút quay về", () => {
    const { button, clearBranchScope } = setup({});
    button?.click();
    expect(clearBranchScope).toHaveBeenCalled();
  });

  it("quyền chỉ cho một số chi nhánh thì không có nút, kể cả khi không được tạo", () => {
    expect(setup({ branchScopeLocked: true }).button).toBeNull();
    expect(
      setup({ branchScopeLocked: true, canCreate: false }).button,
    ).toBeNull();
  });

  it("đang xem toàn công ty thì không có nút", () => {
    expect(setup({ branchScope: null }).button).toBeNull();
  });
});
