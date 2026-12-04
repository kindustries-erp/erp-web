import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as useViewportModule from "@/v2/shared/hooks/useViewport";
import "../../../debts.locale";
import { DebtGroupBySelect } from "./DebtGroupBySelect";

describe("DebtGroupBySelect", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  it("nút hiện cách gộp đang chọn", () => {
    render(<DebtGroupBySelect value="vehicle" onChange={vi.fn()} />);
    const btn = screen.getByTestId("debt-group-by-select");
    expect(btn).toHaveTextContent("Xem theo:");
    expect(btn).toHaveTextContent("Xe");
    expect(btn).toHaveAttribute("data-value", "vehicle");
  });

  it("chọn Khách hàng thì gọi onChange('customer')", () => {
    const onChange = vi.fn();
    render(<DebtGroupBySelect value="vehicle" onChange={onChange} />);
    fireEvent.click(screen.getByTestId("debt-group-by-select"));
    fireEvent.click(screen.getByText("Khách hàng"));
    expect(onChange).toHaveBeenCalledWith("customer");
  });

  it("chọn lại cách đang chọn thì không gọi onChange", () => {
    const onChange = vi.fn();
    render(<DebtGroupBySelect value="party" onChange={onChange} />);
    fireEvent.click(screen.getByTestId("debt-group-by-select"));
    const options = screen.getAllByText("Đối tượng");
    fireEvent.click(options[options.length - 1]);
    expect(onChange).not.toHaveBeenCalled();
  });
});
