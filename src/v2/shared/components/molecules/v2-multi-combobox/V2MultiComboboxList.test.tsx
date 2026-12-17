import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2MultiComboboxList } from "./V2MultiComboboxList";

const options = [
  { value: "a", label: "Chi nhánh A", description: "Quận 1" },
  { value: "b", label: "Chi nhánh B", disabled: true },
];

const renderList = (
  props: Partial<React.ComponentProps<typeof V2MultiComboboxList>> = {},
) => {
  const onToggle = vi.fn();
  const onActiveIndexChange = vi.fn();
  render(
    <V2MultiComboboxList
      filtered={options}
      value={["a"]}
      activeIndex={0}
      emptyLabel="Không có kết quả"
      onToggle={onToggle}
      onActiveIndexChange={onActiveIndexChange}
      {...props}
    />,
  );
  return { onToggle, onActiveIndexChange };
};

describe("V2MultiComboboxList", () => {
  it("đánh dấu lựa chọn đang chọn và hiện mô tả", () => {
    renderList();
    expect(screen.getByRole("option", { name: /Chi nhánh A/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("option", { name: /Chi nhánh B/ })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(screen.getByText("Quận 1")).toBeInTheDocument();
  });

  it("bấm và rê chuột báo lên trên", () => {
    const { onToggle, onActiveIndexChange } = renderList();
    const optionB = screen.getByRole("option", { name: /Chi nhánh B/ });
    fireEvent.mouseEnter(optionB);
    fireEvent.click(optionB);
    expect(onActiveIndexChange).toHaveBeenCalledWith(1);
    expect(onToggle).toHaveBeenCalledWith(options[1]);
  });

  it("hiện nhãn rỗng khi không có lựa chọn", () => {
    renderList({ filtered: [] });
    expect(screen.getByText("Không có kết quả")).toBeInTheDocument();
  });
});
