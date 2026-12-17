import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2SelectionSummary } from "./V2SelectionSummary";
import type { V2SelectionSummaryMetric } from "./V2SelectionSummary.type";

const metrics: V2SelectionSummaryMetric[] = [
  { key: "balanceAmount", label: "Còn nợ", variant: "amount", value: 175500 },
  { key: "caseCount", label: "Số phiếu", variant: "count", value: 6 },
  { key: "pct", label: "Tỷ lệ", variant: "qty", unit: "%", value: 12 },
];

const openButton = () =>
  screen.getByRole("button", { name: "Xem tổng các dòng đã chọn" });

describe("V2SelectionSummary", () => {
  beforeEach(() => {
    useV2LocaleStore.setState({ locale: "vi" });
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  it("không hiển thị gì khi chưa chọn dòng nào", () => {
    const { container } = render(
      <V2SelectionSummary count={0} metrics={metrics} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("chip hiện số dòng đã chọn và chỉ số chính đầu tiên khi không có primaryKey", () => {
    render(<V2SelectionSummary count={2} metrics={metrics} />);
    expect(openButton()).toHaveTextContent("Đã chọn 2");
    expect(openButton()).toHaveTextContent("Còn nợ: 175.500 đ");
  });

  it("chip dùng chỉ số có key trùng primaryKey", () => {
    render(
      <V2SelectionSummary count={2} metrics={metrics} primaryKey="caseCount" />,
    );
    expect(openButton()).toHaveTextContent("Số phiếu: 6");
  });

  it("bấm chip mở popover liệt kê đủ mọi chỉ số", () => {
    render(<V2SelectionSummary count={2} metrics={metrics} />);
    fireEvent.click(openButton());

    expect(screen.getByText("Tổng 2 dòng đã chọn")).toBeInTheDocument();
    expect(screen.getByText("Còn nợ")).toBeInTheDocument();
    expect(screen.getByText("Số phiếu")).toBeInTheDocument();
    expect(screen.getByText("Tỷ lệ")).toBeInTheDocument();
    expect(screen.getByText("12 %")).toBeInTheDocument();
  });
});
