import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2OverviewSectionHeader } from "./V2OverviewSectionHeader";

describe("V2OverviewSectionHeader", () => {
  it("render badge tiêu đề, mô tả, divider và rightSlot", () => {
    render(
      <V2OverviewSectionHeader
        title="Báo cáo lợi nhuận"
        description="12 tháng gần nhất"
        rightSlot={<button type="button">Chọn kỳ</button>}
      />,
    );
    expect(screen.getByText("Báo cáo lợi nhuận")).toBeTruthy();
    expect(screen.getByText("12 tháng gần nhất")).toBeTruthy();
    expect(screen.getByText("Chọn kỳ")).toBeTruthy();
    expect(document.querySelector("span.h-px.w-full")).toBeTruthy();
  });
});
