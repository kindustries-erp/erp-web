import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { open, renderFilter, trigger } from "./V2ColumnHeaderFilter.fixture";

const linkedSelect = {
  filterKey: "receivableStatus",
  placeholder: "Tình trạng thu",
  options: [
    { value: "PARTIAL", label: "Thu 1 phần" },
    { value: "PAID", label: "Đã thu hết" },
  ],
};

describe("V2ColumnHeaderFilter: ô chọn nhóm khóa phụ (linkedSelect)", () => {
  it("chọn nhóm ghi một giá trị vào khóa phụ; chọn Tất cả thì gỡ", () => {
    const props = renderFilter({
      valueType: ColumnValueType.NUMBER,
      linkedSelect,
      onLinkedChange: vi.fn(),
    });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Tình trạng thu" }));
    fireEvent.click(screen.getByRole("button", { name: "Thu 1 phần" }));
    expect(props.onLinkedChange).toHaveBeenCalledWith(["PARTIAL"]);
  });

  it("đang chọn nhóm: nút hiện nhãn nhóm, header tính là đang lọc", () => {
    const props = renderFilter({
      linkedSelect,
      linkedSelected: ["PAID"],
      onLinkedChange: vi.fn(),
    });
    expect(trigger()).toHaveAttribute("data-active", "true");
    open();
    fireEvent.click(screen.getByRole("button", { name: "Tình trạng thu" }));
    fireEvent.click(screen.getByRole("button", { name: "Tất cả" }));
    expect(props.onLinkedChange).toHaveBeenCalledWith([]);
  });

  it("multiple: tick là gửi đủ mảng theo thứ tự nhóm, menu vẫn mở; bỏ chọn tất cả gửi []", () => {
    const onLinkedChange = vi.fn();
    renderFilter({
      linkedSelect: {
        ...linkedSelect,
        multiple: true,
        options: [
          { value: "UNPAID", label: "Chưa thu" },
          ...linkedSelect.options,
        ],
      },
      linkedSelected: ["PAID"],
      onLinkedChange,
    });
    open();
    expect(
      screen.getByRole("button", { name: "Tình trạng thu" }),
    ).toHaveTextContent("Đã thu hết");
    fireEvent.click(screen.getByRole("button", { name: "Tình trạng thu" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Chưa thu" }));
    expect(onLinkedChange).toHaveBeenLastCalledWith(["UNPAID", "PAID"]);
    fireEvent.click(screen.getByText("Thu 1 phần"));
    expect(onLinkedChange).toHaveBeenLastCalledWith(["PARTIAL", "PAID"]);
    expect(
      screen.getByRole("checkbox", { name: "Chưa thu" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bỏ chọn tất cả" }));
    expect(onLinkedChange).toHaveBeenLastCalledWith([]);
  });
});
