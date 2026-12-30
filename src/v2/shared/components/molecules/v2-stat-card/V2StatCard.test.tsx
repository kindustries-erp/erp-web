import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2_ELEVATED_SURFACE_CLASS } from "@/v2/shared/constants/v2Surface";
import { V2StatCard } from "./V2StatCard";

describe("V2StatCard", () => {
  it("renders label, value and unit", () => {
    render(<V2StatCard label="Doanh thu" value="1.250" unit="₫" />);
    expect(screen.getByText("Doanh thu")).toBeInTheDocument();
    expect(screen.getByText("1.250")).toBeInTheDocument();
    expect(screen.getByText("₫")).toBeInTheDocument();
  });

  it("renders trend label with direction colour", () => {
    render(
      <V2StatCard
        label="Hóa đơn"
        value="42"
        trend={{ direction: "down", label: "-5% so với tháng trước" }}
      />,
    );
    const trend = screen.getByText("-5% so với tháng trước");
    expect(trend).toHaveClass("text-rose-600");
  });

  it("màu giá trị giữ cỡ chữ của thẻ; footer hiện khi tải xong", () => {
    const { rerender } = render(
      <V2StatCard
        label="Ròng"
        value="-5"
        valueClassName="text-down-fg"
        footer="60%"
      />,
    );
    expect(screen.getByText("-5")).toHaveClass("text-2xl", "text-down-fg");
    expect(screen.getByText("60%")).toBeInTheDocument();
    rerender(<V2StatCard label="Ròng" value="-5" footer="60%" loading />);
    expect(screen.queryByText("60%")).not.toBeInTheDocument();
  });

  it("hides the value while loading", () => {
    const { container } = render(
      <V2StatCard label="Doanh thu" value="1.250" loading />,
    );
    expect(screen.queryByText("1.250")).not.toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it("chỉ đổ bóng khi bật elevated", () => {
    const { container, rerender } = render(
      <V2StatCard label="Thu" value="1" />,
    );
    expect(container.firstElementChild?.className).not.toContain("box-shadow");
    rerender(<V2StatCard label="Thu" value="1" elevated />);
    expect(container.firstElementChild).toHaveClass(
      ...V2_ELEVATED_SURFACE_CLASS.split(" "),
    );
  });
});
