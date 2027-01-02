import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../../rbacRoles.locale";
import { RoleTemplatePicker } from "./RoleTemplatePicker";

const setup = (branchIds: string[] = [], branchRequired = false) => {
  const onTemplateChange = vi.fn();
  render(
    <RoleTemplatePicker
      templateKey={null}
      onTemplateChange={onTemplateChange}
      branchOptions={[{ value: "id-dt", label: "ĐT — Đào Trí" }]}
      branchIds={branchIds}
      branchRequired={branchRequired}
      onBranchChange={vi.fn()}
    />,
  );
  return onTemplateChange;
};

describe("RoleTemplatePicker", () => {
  it("mở danh sách mẫu theo nhóm và trả về mẫu đã chọn", async () => {
    const onTemplateChange = setup();
    fireEvent.click(screen.getByRole("combobox", { name: "Vai trò mẫu" }));
    expect(await screen.findByText("Điều hành")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Kế toán viên"));
    expect(onTemplateChange).toHaveBeenCalledWith("accountant");
  });

  it("mẫu chi nhánh báo phải chọn chi nhánh, không gợi ý toàn công ty", () => {
    setup([], true);
    expect(
      screen.getByText(/phải chọn ít nhất một chi nhánh/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Để trống là xem toàn công ty/)).toBeNull();
  });

  it("nói rõ chi nhánh không áp cho quyền riêng của Garage", () => {
    setup(["id-dt"]);
    expect(screen.getByText(/quyền riêng của Garage/)).toBeInTheDocument();
  });
});
