import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceReconcileDrawer } from "./InvoiceReconcileDrawer";

describe("InvoiceReconcileDrawer", () => {
  it("chọn nguồn rồi chọn kỳ thì mở sheet Theo hóa đơn", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(
      <InvoiceReconcileDrawer sources={["BANK", "CASH"]} onClose={vi.fn()} />,
    );
    fireEvent.click(screen.getByText("Sổ quỹ"));
    fireEvent.click(screen.getByRole("button", { name: /Tháng này/ }));
    expect(open.mock.calls[0][0]).toMatch(
      /^\/finance-reconciliation\?source=CASH&from=.*&sheet=invoice$/,
    );
    open.mockRestore();
  });

  it("chỉ xem được một nguồn thì không hỏi nguồn", () => {
    render(<InvoiceReconcileDrawer sources={["BANK"]} onClose={vi.fn()} />);
    expect(screen.queryByText("Sổ quỹ")).toBeNull();
  });
});
