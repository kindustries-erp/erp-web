import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCaseStatusSelect } from "./GarageCaseStatusSelect";

const open = () =>
  fireEvent.click(screen.getByRole("combobox", { name: "Trạng thái phiếu" }));

describe("GarageCaseStatusSelect", () => {
  it("xe ERP đang Tiếp nhận: khóa trạng thái không chuyển được, chọn Báo giá thì gửi ngay", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseStatusSelect
        status="INTAKE"
        origin="NATIVE"
        onChange={onChange}
      />,
    );
    open();
    const completed = screen.getByRole("option", { name: /Hoàn thành/ });
    expect(completed).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("option", { name: /Báo giá/ }));
    expect(onChange).toHaveBeenCalledWith("QUOTED");
  });

  it("chọn Hủy: hỏi xác nhận, bấm Hủy phiếu mới gửi", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseStatusSelect
        status="IN_PROGRESS"
        origin="NATIVE"
        onChange={onChange}
      />,
    );
    open();
    fireEvent.click(screen.getByRole("option", { name: /Hủy/ }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Hủy phiếu" }));
    expect(onChange).toHaveBeenCalledWith("CANCELLED");
  });

  it("xe KGara áp dụng cùng bảng chuyển trạng thái như xe ERP", () => {
    render(
      <GarageCaseStatusSelect
        status="COMPLETED"
        origin="KGARA_SYNC"
        onChange={vi.fn()}
      />,
    );
    open();
    expect(screen.getByRole("option", { name: /Báo giá/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(
      screen.getByRole("option", { name: /Đang làm/ }),
    ).not.toHaveAttribute("aria-disabled", "true");
  });
});
