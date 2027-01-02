import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { canTakeGridFocus, useGridKeyFallback } from "./useGridKeyFallback";

const Host: React.FC<{
  onKeyDown: (e: React.KeyboardEvent) => void;
  disabled?: boolean;
  hidden?: boolean;
  children?: React.ReactNode;
}> = ({ onKeyDown, disabled, hidden, children }) => {
  const gridRef = React.useRef<HTMLDivElement>(null);
  useGridKeyFallback({ gridRef, onKeyDown, disabled });
  return (
    <div style={{ display: hidden ? "none" : undefined }}>
      <div ref={gridRef} tabIndex={0} data-testid="grid" />
      <button>Nút</button>
      <input aria-label="Tìm" />
      {children}
    </div>
  );
};

const setup = (props: Partial<React.ComponentProps<typeof Host>> = {}) => {
  const onKeyDown = vi.fn((e: React.KeyboardEvent) => e.preventDefault());
  render(<Host onKeyDown={onKeyDown} {...props} />);
  const press = (key: string, more: object = {}) =>
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key,
      ...more,
    });
  return { onKeyDown, press, grid: screen.getByTestId("grid") };
};

describe("useGridKeyFallback", () => {
  it("con trỏ ở trang: phím tới lưới, lưới nhận con trỏ, trang không cuộn", () => {
    const { onKeyDown, press, grid } = setup();
    expect(press("ArrowDown", { shiftKey: true })).toBe(false);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    const event = onKeyDown.mock.calls[0][0];
    expect(event).toMatchObject({ key: "ArrowDown", shiftKey: true });
    expect(event.target).toBe(grid);
    expect(event.currentTarget).toBe(grid);
    expect(grid).toHaveFocus();
  });

  it("vừa bấm nút: mũi tên về lưới, Enter và Space vẫn là của nút", () => {
    const { onKeyDown, press } = setup();
    screen.getByText("Nút").focus();
    press("Enter");
    press(" ");
    press("Tab");
    expect(onKeyDown).not.toHaveBeenCalled();
    press("ArrowDown");
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it("đang gõ ở ô nhập, đang sửa ô, hoặc phím đã có nơi xử lý thì không giành", () => {
    const { onKeyDown, press } = setup();
    screen.getByLabelText("Tìm").focus();
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
    screen.getByText("Nút").focus();
    screen
      .getByText("Nút")
      .addEventListener("keydown", (e) => e.preventDefault());
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it("disabled thì không nhận", () => {
    const { onKeyDown, press } = setup({ disabled: true });
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it.each(["dialog", "menu", "listbox"])("có %s đang mở thì nhường", (role) => {
    const { onKeyDown, press } = setup({ children: <div role={role} /> });
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it("hộp thoại đã ẩn thì không cản", () => {
    const { onKeyDown, press } = setup({
      children: <div role="dialog" style={{ display: "none" }} />,
    });
    press("ArrowDown");
    expect(onKeyDown).toHaveBeenCalled();
  });

  it("lưới ở tab ERP đang ẩn thì không nhận", () => {
    const { onKeyDown, press, grid } = setup({ hidden: true });
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(canTakeGridFocus(grid)).toBe(false);
  });

  it("nút mở danh sách giữ mũi tên của nó", () => {
    const { onKeyDown, press } = setup({
      children: <button aria-haspopup="menu">Menu</button>,
    });
    screen.getByText("Menu").focus();
    press("ArrowDown");
    expect(onKeyDown).not.toHaveBeenCalled();
  });
});
