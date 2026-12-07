import { render, screen } from "@testing-library/react";
import { Clock } from "lucide-react";
import { describe, expect, it } from "vitest";
import { TabBarChipTooltip } from "./TabBarChipTooltip";

describe("TabBarChipTooltip", () => {
  it("tiêu đề đậm, dòng có icon hoặc chấm, thanh theo tỷ lệ và thanh chồng", () => {
    const { container } = render(
      <TabBarChipTooltip
        title="Phải thu"
        rows={[
          { label: "Tuổi nợ" },
          { label: "31–60", value: "5 ₫", icon: Clock, share: 140 },
          { label: "Tổng", value: "8 ₫" },
          {
            label: "Cơ cấu",
            segments: [
              { share: 25, tone: "success" },
              { share: 75, tone: "danger" },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByText("Phải thu")).toHaveClass("font-bold");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    const bars = screen.getAllByTestId("chip-tooltip-bar");
    expect(bars).toHaveLength(2);
    // Tỷ lệ ngoài 0–100 bị chặn lại
    expect(bars[0]?.firstElementChild).toHaveStyle({ width: "100%" });
    expect(bars[1]?.children).toHaveLength(2);
  });
});
