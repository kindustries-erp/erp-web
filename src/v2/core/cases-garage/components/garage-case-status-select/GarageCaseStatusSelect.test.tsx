import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCaseStatusSelect } from "./GarageCaseStatusSelect";

const open = () =>
  fireEvent.click(screen.getByRole("button", { name: "Trạng thái phiếu" }));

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
    const completed = screen.getByRole("button", { name: "Hoàn thành" });
    expect(completed).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Báo giá" }));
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
    fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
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
    expect(screen.getByRole("button", { name: "Báo giá" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Đang làm" })).not.toBeDisabled();
  });
});
