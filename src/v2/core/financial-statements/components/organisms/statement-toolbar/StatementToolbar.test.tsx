import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  V2PageTabsContext,
  V2TabPanel,
} from "@/v2/shared/components/molecules/v2-tab-panel";
import "../../../financialStatements.locale";
import {
  StatementToolbar,
  type StatementToolbarProps,
} from "./StatementToolbar";

const base: StatementToolbarProps = {
  value: { year: 2026, month: 0, book: "FINANCIAL", includePending: false },
  onChange: vi.fn(),
};

describe("StatementToolbar", () => {
  it("hiện mã mẫu, nhãn Cân và bộ lọc; ghi chú chỉ mở khi hỏi", async () => {
    render(
      <StatementToolbar
        {...base}
        formCode="B02-DNN"
        balanced
        notes={["Ghi chú A", "Ghi chú B"]}
      />,
    );
    expect(screen.getByText("B02-DNN")).toBeInTheDocument();
    expect(screen.getByText("Cân")).toBeInTheDocument();
    expect(screen.getByLabelText("Năm")).toBeInTheDocument();
    expect(screen.queryByText("Ghi chú A")).toBeNull();
    fireEvent.focus(screen.getByRole("button", { name: "Ghi chú số liệu" }));
    const tip = await screen.findByRole("tooltip");
    expect(within(tip).getByText("Ghi chú A")).toBeInTheDocument();
    expect(within(tip).getByText("Ghi chú B")).toBeInTheDocument();
  });

  it("không có ghi chú, chưa cân: không có nút ⓘ và nhãn Cân", () => {
    render(<StatementToolbar {...base} />);
    expect(screen.queryByTestId("statement-notes")).toBeNull();
    expect(screen.queryByText("Cân")).toBeNull();
  });

  it("trong trang có tab: nằm ở slot tiêu đề của đúng tab", () => {
    const slot = document.createElement("div");
    document.body.appendChild(slot);
    render(
      <V2PageTabsContext.Provider
        value={{ activeTab: "b02", slots: { b02: slot } }}
      >
        <V2TabPanel tabKey="b02">
          <StatementToolbar {...base} formCode="B02-DNN" />
        </V2TabPanel>
      </V2PageTabsContext.Provider>,
    );
    expect(within(slot).getByText("B02-DNN")).toBeInTheDocument();
    expect(
      within(screen.getByRole("tabpanel")).queryByText("B02-DNN"),
    ).toBeNull();
    slot.remove();
  });
});
