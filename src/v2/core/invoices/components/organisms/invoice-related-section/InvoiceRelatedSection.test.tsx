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

  const actions = () => ({
    onMatch: vi.fn(),
    onOpenMatching: vi.fn(),
    onUnmatch: vi.fn(),
  });
  const reduction = {
    role: "ADJUSTED_BY" as const,
    id: "b",
    invoiceNo: "1830",
    totalAmount: -946_980,
  };

  it("bấm số thì mở hóa đơn kia; không có quyền thì không có nút ghép", () => {
    const onOpenInvoice = vi.fn();
    render(
      <InvoiceRelatedSection
        invoice={{
          ...mockInvoice,
          taxInvoiceStatus: 5,
          relations: [reduction],
        }}
        onOpenInvoice={onOpenInvoice}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "1830" }));
    expect(onOpenInvoice).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("button", { name: "Ghép" })).toBeNull();
  });

  it("chưa ghép: hỏi xác nhận rồi mới ghép, đúng chiều điều chỉnh → gốc", () => {
    const matching = actions();
    render(
      <InvoiceRelatedSection
        invoice={{
          ...mockInvoice,
          taxInvoiceStatus: 5,
          relations: [reduction],
        }}
        matching={matching}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ghép" }));
    expect(matching.onMatch).not.toHaveBeenCalled();
    expect(screen.getByText(/1830 \(-946\.980 ₫\)/)).toBeInTheDocument();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Ghép" }).slice(-1)[0],
    );
    expect(matching.onMatch).toHaveBeenCalledWith({
      adjustingInvoiceId: "b",
      originalInvoiceId: "inv-1",
      basis: "REFERENCE",
    });
  });

  it("đã ghép: bỏ ghép phải có lý do", () => {
    const matching = actions();
    render(
      <InvoiceRelatedSection
        invoice={{
          ...mockInvoice,
          taxInvoiceStatus: 5,
          relations: [{ ...reduction, matchId: "m1" }],
        }}
        matching={matching}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bỏ ghép" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ghép nhầm" },
    });
    fireEvent.click(
      screen.getAllByRole("button", { name: "Bỏ ghép" }).slice(-1)[0],
    );
    expect(matching.onUnmatch).toHaveBeenCalledWith("m1", "ghép nhầm");
  });

  it("hóa đơn điều chỉnh chưa rõ gốc thì mở màn ghép để chọn", () => {
    const matching = actions();
    render(
      <InvoiceRelatedSection
        invoice={{ ...mockInvoice, taxInvoiceStatus: 3, total: -500 }}
        matching={matching}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ghép vào HĐ gốc" }));
    expect(matching.onOpenMatching).toHaveBeenCalledOnce();
  });

  it("hóa đơn gốc được nêu đã bị thay thế thì mở màn ghép để chọn hóa đơn khác", () => {
    render(
      <InvoiceRelatedSection
        invoice={{
          ...mockInvoice,
          taxInvoiceStatus: 3,
          total: -500,
          relations: [
            { role: "ADJUSTS", id: "o", invoiceNo: "1", taxInvoiceStatus: 4 },
          ],
        }}
        matching={actions()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Ghép" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ghép vào HĐ gốc" }),
    ).toBeInTheDocument();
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
