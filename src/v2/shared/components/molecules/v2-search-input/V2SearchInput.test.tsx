import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as useViewportModule from "@/v2/shared/hooks/useViewport";
import { V2SearchInput } from "./V2SearchInput";

const box = () => screen.getByRole("textbox");

describe("V2SearchInput", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("debounces onChange while typing", () => {
    const onChange = vi.fn();
    render(<V2SearchInput onChange={onChange} debounceMs={300} />);
    fireEvent.change(box(), { target: { value: "hd" } });
    expect(onChange).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("hd");
  });

  it("applies inputClassName to the input", () => {
    render(<V2SearchInput onChange={vi.fn()} inputClassName="h-11" />);
    expect(box()).toHaveClass("h-11");
  });

  it("commits immediately on Enter", () => {
    const onChange = vi.fn();
    render(<V2SearchInput onChange={onChange} />);
    fireEvent.change(box(), { target: { value: "abc" } });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("abc");
  });

  it("clears with the clear button and calls onChange with empty text", () => {
    const onChange = vi.fn();
    render(<V2SearchInput value="abc" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Xóa tìm kiếm" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(box()).toHaveValue("");
  });

  it("follows an external value change without calling onChange", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <V2SearchInput value="abc" onChange={onChange} />,
    );
    rerender(<V2SearchInput value="" onChange={onChange} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(box()).toHaveValue("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("hides the clear button when empty", () => {
    render(<V2SearchInput onChange={vi.fn()} />);
    expect(
      screen.queryByRole("button", { name: "Xóa tìm kiếm" }),
    ).not.toBeInTheDocument();
  });

  it("shows full placeholder tooltip on focus when empty on desktop", () => {
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    const fullPlaceholder =
      "Tìm theo tên tệp, định dạng, người tải lên, chứng từ...";
    render(<V2SearchInput onChange={vi.fn()} placeholder={fullPlaceholder} />);
    fireEvent.focus(box());
    expect(screen.getByRole("tooltip")).toHaveTextContent(fullPlaceholder);
  });

  it("ghi phím tắt trong tooltip, ô trống không có nhãn phím", () => {
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
    const ref = { current: null } as React.RefObject<HTMLInputElement>;
    render(
      <V2SearchInput
        onChange={vi.fn()}
        placeholder="Tìm phiếu"
        inputRef={ref}
        shortcutKeys={["Ctrl", "F"]}
      />,
    );
    expect(ref.current).toBe(box());
    expect(box()).toHaveAttribute("aria-keyshortcuts", "Control+F Meta+F");
    expect(screen.queryByText("Ctrl")).not.toBeInTheDocument();
    fireEvent.focus(box());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Tìm phiếu (Ctrl F)");
  });

  it("rộng cố định, không giãn khi focus; className đổi được độ rộng", () => {
    const { container, rerender } = render(
      <V2SearchInput onChange={vi.fn()} />,
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("sm:w-40");
    expect(root?.className).not.toMatch(/focus-within:w-|transition/);
    rerender(<V2SearchInput onChange={vi.fn()} className="sm:w-full" />);
    expect(root).toHaveClass("sm:w-full");
    expect(root).not.toHaveClass("sm:w-40");
  });
});
