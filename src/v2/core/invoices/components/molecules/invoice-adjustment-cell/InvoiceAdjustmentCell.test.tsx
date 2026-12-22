import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { mockInvoice } from "../../organisms/invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceAdjustmentCell } from "./InvoiceAdjustmentCell";

describe("InvoiceAdjustmentCell", () => {
  it("hóa đơn gốc hiện tổng điều chỉnh có dấu, không có thì gạch ngang", () => {
    const { rerender } = render(
      <InvoiceAdjustmentCell
        invoice={{ ...mockInvoice, adjustmentAmount: 200_000 }}
      />,
    );
    expect(screen.getByText("+200.000 ₫")).toBeInTheDocument();
    rerender(<InvoiceAdjustmentCell invoice={mockInvoice} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("hóa đơn điều chỉnh: đã ghép thì mở được HĐ gốc, chưa ghép thì báo", () => {
    const onOpen = vi.fn();
    const adjusting = { ...mockInvoice, taxInvoiceStatus: 3, total: -5 };
    const { rerender } = render(
      <InvoiceAdjustmentCell
        invoice={{
          ...adjusting,
          relations: [
            { role: "ADJUSTS", id: "o", invoiceNo: "1827", matchId: "m" },
          ],
        }}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "→ HĐ 1827" }));
    expect(onOpen).toHaveBeenCalledWith("o");
    rerender(<InvoiceAdjustmentCell invoice={adjusting} />);
    expect(screen.getByText("Chưa ghép")).toBeInTheDocument();
  });

  it("hóa đơn thay thế hiện phần chênh với hóa đơn cũ", () => {
    render(
      <InvoiceAdjustmentCell
        invoice={{
          ...mockInvoice,
          total: 1_171_122,
          relations: [
            { role: "REPLACES", invoiceNo: "134", totalAmount: 1_157_055 },
          ],
        }}
      />,
    );
    expect(screen.getByText("thay HĐ 134, chênh +14.067")).toBeInTheDocument();
  });
});
