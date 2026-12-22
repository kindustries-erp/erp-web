import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockInvoice } from "../invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceAmountSection } from "./InvoiceAmountSection";

const adjusted = {
  ...mockInvoice,
  total: 2_268_902,
  adjustmentAmount: -2_268_902,
  effectiveAmount: 0,
  netOffAmount: 2_268_902,
  remainingAmount: 0,
  overpaidAmount: 2_268_902,
  relations: [
    {
      role: "ADJUSTED_BY" as const,
      id: "a",
      invoiceNo: "1160",
      totalAmount: -2_268_902,
      matchId: "m",
    },
  ],
};

describe("InvoiceAmountSection", () => {
  it("hóa đơn gốc: tổng, từng lần điều chỉnh, sau điều chỉnh và thu vượt", () => {
    render(<InvoiceAmountSection invoice={adjusted} />);
    expect(screen.getByText("Tổng HĐ gốc")).toBeInTheDocument();
    expect(screen.getByText("ĐC bởi 1160")).toBeInTheDocument();
    expect(screen.getByText("-2.268.902 ₫")).toBeInTheDocument();
    expect(screen.getByText("Sau điều chỉnh")).toBeInTheDocument();
    expect(screen.getByText("Thu/chi vượt")).toBeInTheDocument();
    expect(screen.queryByText("Còn lại")).toBeNull();
  });

  it("hóa đơn thường chỉ có tổng, đã thu/chi, còn lại", () => {
    render(<InvoiceAmountSection invoice={{ ...mockInvoice, paid: 51_607 }} />);
    expect(screen.getByText("Tổng tiền")).toBeInTheDocument();
    expect(screen.getByText("100.000 ₫")).toBeInTheDocument();
    expect(screen.queryByText("Sau điều chỉnh")).toBeNull();
  });

  it("đã ghép vào HĐ gốc hoặc hết hiệu lực thì không hiện", () => {
    const { container, rerender } = render(
      <InvoiceAmountSection
        invoice={{
          ...mockInvoice,
          relations: [{ role: "ADJUSTS", invoiceNo: "1", matchId: "m" }],
        }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <InvoiceAmountSection
        invoice={{ ...mockInvoice, taxInvoiceStatus: 4 }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
