import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCaseStatusSelect } from "./GarageCaseStatusSelect";

const open = () =>
  fireEvent.click(screen.getByRole("combobox", { name: "Trạng thái phiếu" }));

describe("GarageCaseStatusSelect", () => {
  it("xe ERP đang Tiếp nhận: chỉ hiện trạng thái chuyển được, chọn Báo giá thì gửi ngay", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseStatusSelect
        status="INTAKE"
        origin="NATIVE"
        onChange={onChange}
      />,
    );
    open();
    expect(screen.queryByRole("option", { name: "Hoàn thành" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Báo giá" }));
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
    fireEvent.click(screen.getByRole("option", { name: "Hủy" }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Hủy phiếu" }));
    expect(onChange).toHaveBeenCalledWith("CANCELLED");
  });

  it("xe KGara đổi tự do sang mọi trạng thái", () => {
    render(
      <GarageCaseStatusSelect
        status="COMPLETED"
        origin="KGARA_SYNC"
        onChange={vi.fn()}
      />,
    );
    open();
    expect(screen.getAllByRole("option")).toHaveLength(5);
  });
});
