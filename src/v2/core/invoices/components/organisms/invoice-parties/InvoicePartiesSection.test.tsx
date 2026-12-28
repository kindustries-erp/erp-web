import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { InvoiceRow } from "../../../domain/invoice.types";
import { InvoicePartiesSection } from "./InvoicePartiesSection";
import { resolveInvoiceParties } from "./invoiceParties.rule";

const base = {
  id: "1",
  direction: "IN",
  partner: "Công ty A",
  taxCode: "0101",
  sellerName: "Công ty A",
  sellerTaxCode: "0101",
  buyerName: "Công ty Mình",
  buyerTaxCode: "0303",
} as InvoiceRow;

describe("InvoicePartiesSection", () => {
  it("mua vào: bên bán là nhà cung cấp, bên mua là công ty mình", () => {
    render(<InvoicePartiesSection invoice={base} />);
    expect(screen.getByText("Nhà cung cấp")).toBeInTheDocument();
    expect(screen.getByText("Công ty mình")).toBeInTheDocument();
    const buyer = within(screen.getByTestId("invoice-party-buyer"));
    expect(buyer.getByText("Công ty Mình")).toBeInTheDocument();
    expect(buyer.getByText("0303")).toBeInTheDocument();
  });

  it("một nút thu gọn cho cả hai bên", () => {
    render(<InvoicePartiesSection invoice={base} />);
    fireEvent.click(screen.getByTestId("drawer-section-toggle-btn"));
    const body = screen.getByTestId("drawer-section-body-wrapper");
    expect(body).toHaveAttribute("aria-hidden", "true");
    expect(body).toContainElement(screen.getByTestId("invoice-party-seller"));
    expect(body).toContainElement(screen.getByTestId("invoice-party-buyer"));
  });

  it("bán ra: đổi vai hai bên", () => {
    const [seller, buyer] = resolveInvoiceParties({
      ...base,
      direction: "OUT",
    });
    expect([seller.role, buyer.role]).toEqual(["self", "customer"]);
  });

  it("đối tác thiếu tên thì lấy đầu hóa đơn, không gán nhầm cho công ty mình", () => {
    const [seller, buyer] = resolveInvoiceParties({
      ...base,
      sellerName: null,
      sellerTaxCode: null,
      buyerName: "",
      buyerTaxCode: null,
    });
    expect(seller).toMatchObject({ name: "Công ty A", taxCode: "0101" });
    expect(buyer.name).toBe("—");
    expect(buyer.taxCode).toBeUndefined();
  });

  it("khách cá nhân: tên người mua thành tên bên mua, không lặp dòng", () => {
    const [, person] = resolveInvoiceParties({
      ...base,
      direction: "OUT",
      buyerName: null,
      buyerPersonalName: "Nguyễn Văn B",
    });
    expect(person.name).toBe("Nguyễn Văn B");
    expect(person.contact).toBeUndefined();
    const [, company] = resolveInvoiceParties({
      ...base,
      buyerPersonalName: "Nguyễn Văn B",
    });
    expect(company.contact).toBe("Nguyễn Văn B");
  });
});
