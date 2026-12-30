import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { V2ChatChoices } from "./V2ChatChoices";

it("bấm lựa chọn nào thì gọi đúng lựa chọn đó; khóa thì không bấm được", () => {
  const first = vi.fn();
  const second = vi.fn();
  const choices = [
    { key: "1", label: "Mục một", description: "Mô tả", onSelect: first },
    { key: "2", label: "Mục hai", onSelect: second },
  ];
  const view = render(<V2ChatChoices message="Chọn:" choices={choices} />);
  expect(screen.getByText("Mô tả")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Mục hai" }));
  expect(second).toHaveBeenCalledTimes(1);
  expect(first).not.toHaveBeenCalled();
  view.rerender(<V2ChatChoices message="Chọn:" choices={choices} disabled />);
  expect(screen.getByRole("button", { name: "Mục hai" })).toBeDisabled();
});
