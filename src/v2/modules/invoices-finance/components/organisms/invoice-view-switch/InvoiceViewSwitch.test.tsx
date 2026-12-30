import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2PageTabsContext } from "@/v2/shared/components/molecules/v2-tab-panel";
import { InvoiceViewSwitch } from "./InvoiceViewSwitch";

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

  it("ngoài trang có tab thì không hiện", () => {
    render(<InvoiceViewSwitch direction="IN" view="lines" />);
    expect(screen.queryByText("Theo dòng hàng")).not.toBeInTheDocument();
  });
});
