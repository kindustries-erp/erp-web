import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmployeesManagementActions } from "./EmployeesManagementActions";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

const setup = (over: Partial<EmployeesManagementPageState>) => {
  const open = vi.fn();
  const state = {
    t: (key: string, fallback?: string) => fallback ?? key,
    canCreate: true,
    canUpdate: true,
    branchScope: { id: "b2", label: "ĐT · Đào Trí" },
    open,
    ...over,
  } as unknown as EmployeesManagementPageState;
  render(<EmployeesManagementActions state={state} />);
  return { open };
};

describe("EmployeesManagementActions", () => {
  it("trang chi nhánh chỉ có nút thêm, không có nút về toàn công ty", () => {
    const { open } = setup({});
    expect(screen.queryByText("Xem toàn công ty")).toBeNull();
    screen.getByText("Thêm nhân viên").click();
    expect(open).toHaveBeenCalledWith(null, "edit");
  });

  it("không được tạo thì không có nút nào", () => {
    setup({ canCreate: false });
    expect(screen.queryByRole("button")).toBeNull();
  });
});
