import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CasesDashboardPeriodReportButton } from "./CasesDashboardPeriodReportButton";

vi.mock("../drawers/GaragePeriodReportDrawer", () => ({
  GaragePeriodReportDrawer: ({ onClose }: { onClose: () => void }) => (
    <button type="button" data-testid="period-report-drawer" onClick={onClose}>
      close
    </button>
  ),
}));

describe("CasesDashboardPeriodReportButton", () => {
  it("mở drawer báo cáo kỳ khi bấm và đóng lại được", () => {
    render(<CasesDashboardPeriodReportButton />);
    expect(screen.queryByTestId("period-report-drawer")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Xuất báo cáo kỳ|Export period report/,
      }),
    );
    fireEvent.click(screen.getByTestId("period-report-drawer"));

    expect(screen.queryByTestId("period-report-drawer")).toBeNull();
  });
});
