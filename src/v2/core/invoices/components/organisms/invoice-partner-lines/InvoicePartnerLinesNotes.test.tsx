import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoicePartnerLinesNotes } from "./InvoicePartnerLinesNotes";

describe("InvoicePartnerLinesNotes", () => {
  it("nêu phần đã loại và số hóa đơn lệch", () => {
    render(
      <InvoicePartnerLinesNotes
        notes={{
          excludedLines: { count: 37, invoiceCount: 9, totalAmount: 21742409 },
          unmatchedInvoices: 2,
        }}
      />,
    );
    expect(
      screen.getByText(/37 dòng của 9 HĐ bị thay thế\/hủy: 21\.742\.409/),
    ).toBeInTheDocument();
    expect(screen.getByText(/2 HĐ có tổng các dòng lệch/)).toBeInTheDocument();
  });

  it("không có gì cần nói thì không hiện", () => {
    const { container } = render(
      <InvoicePartnerLinesNotes
        notes={{
          excludedLines: { count: 0, invoiceCount: 0, totalAmount: 0 },
          unmatchedInvoices: 0,
        }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
