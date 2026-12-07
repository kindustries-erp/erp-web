import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  currentCareMonth,
  shiftCareMonth,
} from "../../../domain/customerCareRules";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareReportPanel } from "./CareReportPanel";

const renderPanel = () =>
  render(
    <CareStoryProvider>
      <CareReportPanel />
    </CareStoryProvider>,
  );

describe("CareReportPanel", () => {
  it("gộp số tin mọi chiến dịch theo nhóm và liệt kê theo trạng thái", () => {
    renderPanel();
    expect(screen.getByTestId("care-report-month")).toHaveTextContent(
      currentCareMonth(),
    );
    const card = (label: string) =>
      screen.getByText(label).closest("[class]")?.parentElement as HTMLElement;
    expect(within(card("Tin đã xếp")).getByText("97")).toBeInTheDocument();
    expect(within(card("Đã gửi")).getByText("90")).toBeInTheDocument();
    expect(screen.getByText("Theo trạng thái")).toBeInTheDocument();
    expect(screen.getByText("Cờ không nhận tin mới")).toBeInTheDocument();
  });

  it("không cho sang tháng sau tháng hiện tại; lùi được một tháng", () => {
    renderPanel();
    expect(screen.getByRole("button", { name: "Tháng sau" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Tháng trước" }));
    expect(screen.getByTestId("care-report-month")).toHaveTextContent(
      shiftCareMonth(currentCareMonth(), -1),
    );
  });
});
