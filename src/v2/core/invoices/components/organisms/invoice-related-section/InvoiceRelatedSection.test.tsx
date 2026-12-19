import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { mockInvoice } from "../invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceRelatedSection } from "./InvoiceRelatedSection";

describe("InvoiceRelatedSection", () => {
  it("hóa đơn thường không hiện khối", () => {
    const { container } = render(
      <InvoiceRelatedSection invoice={mockInvoice} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("hóa đơn bị điều chỉnh hiện giá trị gốc, lần điều chỉnh và sau cùng", () => {
    const onOpenInvoice = vi.fn();
    render(
      <InvoiceRelatedSection
        invoice={{
          ...mockInvoice,
          taxInvoiceStatus: 5,
          totalAmount: 10_800_000,
          adjustedTotalAmount: 9_853_020,
          relations: [
            {
              role: "ADJUSTED_BY",
              id: "b",
              invoiceNo: "1830",
              totalAmount: -946_980,
            },
          ],
        }}
        onOpenInvoice={onOpenInvoice}
      />,
    );
    expect(screen.getByText(/^10\.800\.000/)).toBeInTheDocument();
    expect(screen.getByText(/^9\.853\.020/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "1830" }));
    expect(onOpenInvoice).toHaveBeenCalledWith("b");
  });

  it("thiếu hóa đơn gốc thì cảnh báo; bị thay thế thì nói không tính vào tổng", () => {
    const { unmount } = render(
      <InvoiceRelatedSection
        invoice={{ ...mockInvoice, taxInvoiceStatus: 3 }}
      />,
    );
    expect(screen.getByText("Chưa rõ HĐ gốc")).toBeInTheDocument();
    unmount();
    render(
      <InvoiceRelatedSection
        invoice={{ ...mockInvoice, taxInvoiceStatus: 4 }}
      />,
    );
    expect(screen.getByText(/không tính vào tổng/)).toBeInTheDocument();
  });
});
