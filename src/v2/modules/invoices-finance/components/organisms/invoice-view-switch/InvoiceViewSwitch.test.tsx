import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2PageTabsContext } from "@/v2/shared/components/molecules/v2-tab-panel";
import { InvoiceViewSwitch } from "./InvoiceViewSwitch";

const viewport = vi.hoisted(() => ({ isMobile: false }));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => viewport,
}));

describe("InvoiceViewSwitch", () => {
  it("bấm từng nấc mở đúng tab cùng chiều hóa đơn", () => {
    const selectTab = vi.fn();
    render(
      <V2PageTabsContext.Provider
        value={{ activeTab: "out", slots: {}, selectTab }}
      >
        <InvoiceViewSwitch direction="OUT" view="invoices" />
      </V2PageTabsContext.Provider>,
    );
    fireEvent.click(screen.getByText("Theo dòng hàng"));
    fireEvent.click(screen.getByText("Theo mặt hàng"));
    expect(selectTab.mock.calls.map(([key]) => key)).toEqual([
      "out-lines",
      "out-items",
    ]);
  });

  it.each([
    [false, 3],
    [true, 0],
  ])("điện thoại (%s) thì bỏ biểu tượng cho đủ ba nút", (mobile, icons) => {
    viewport.isMobile = mobile;
    const { container } = render(
      <V2PageTabsContext.Provider
        value={{ activeTab: "in", slots: {}, selectTab: vi.fn() }}
      >
        <InvoiceViewSwitch direction="IN" view="invoices" />
      </V2PageTabsContext.Provider>,
    );
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(container.querySelectorAll("svg")).toHaveLength(icons);
  });

  it("ngoài trang có tab thì không hiện", () => {
    render(<InvoiceViewSwitch direction="IN" view="lines" />);
    expect(screen.queryByText("Theo dòng hàng")).not.toBeInTheDocument();
  });
});
