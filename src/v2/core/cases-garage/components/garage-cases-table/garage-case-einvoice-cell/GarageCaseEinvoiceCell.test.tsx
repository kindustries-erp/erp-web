import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCaseEinvoiceCell } from "./GarageCaseEinvoiceCell";

describe("GarageCaseEinvoiceCell", () => {
  it("mỗi bên một link mở SInvoice ở tab mới, không mở chi tiết phiếu", () => {
    const onRow = vi.fn();
    render(
      <div onClick={onRow} onDoubleClick={onRow}>
        <GarageCaseEinvoiceCell
          item={{
            einvoices: [
              {
                buyerRole: "CUSTOMER",
                status: "SENT",
                invoiceNo: null,
                url: "https://sinvoice/99/invoice-draft-update",
              },
              {
                buyerRole: "INSURER",
                status: "ISSUED",
                invoiceNo: "C26TWK15",
                url: "https://sinvoice/",
              },
            ],
          }}
        />
      </div>,
    );
    const draft = screen.getByRole("link", { name: /KH · Nháp/ });
    expect(draft).toHaveAttribute(
      "href",
      "https://sinvoice/99/invoice-draft-update",
    );
    expect(draft).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /BH · C26TWK15/ })).toBeTruthy();
    fireEvent.click(draft);
    fireEvent.doubleClick(draft);
    expect(onRow).not.toHaveBeenCalled();
  });

  it("chưa xuất, hoặc API cũ chưa trả: gạch ngang", () => {
    const { container, rerender } = render(
      <GarageCaseEinvoiceCell item={{ einvoices: [] }} />,
    );
    expect(container).toHaveTextContent(/^—$/);
    rerender(<GarageCaseEinvoiceCell item={{}} />);
    expect(container).toHaveTextContent(/^—$/);
  });
});
