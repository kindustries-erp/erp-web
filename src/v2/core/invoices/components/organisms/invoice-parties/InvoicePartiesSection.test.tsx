import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("dòng trống bị ẩn, tài khoản bên bán hiện khi có", () => {
    const { rerender } = render(<InvoicePartiesSection invoice={base} />);
    expect(screen.queryByText("Địa chỉ")).toBeNull();
    expect(screen.queryByText("CCCD / CMND")).toBeNull();
    expect(screen.queryByText("Tài khoản ngân hàng")).toBeNull();

    rerender(
      <InvoicePartiesSection
        invoice={{ ...base, sellerBank: " 0123 - Ngân hàng A " }}
      />,
    );
    const seller = within(screen.getByTestId("invoice-party-seller"));
    expect(seller.getByText("0123 - Ngân hàng A")).toBeInTheDocument();
  });

  it("địa chỉ dài nằm một hàng, bị cắt thì rê chuột hiện đủ", async () => {
    const address = "Lầu 20A, 72 Đường Mẫu, Phường Thử Nghiệm";
    render(
      <InvoicePartiesSection invoice={{ ...base, sellerAddress: address }} />,
    );
    const line = screen.getByText(address);
    expect(line).toHaveClass("truncate");
    Object.defineProperty(line, "scrollWidth", { value: 500 });
    Object.defineProperty(line, "clientWidth", { value: 100 });
    await userEvent.hover(line);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(address);
  });

  it("chữ không bị cắt thì không hiện tooltip", async () => {
    render(<InvoicePartiesSection invoice={base} />);
    await userEvent.hover(screen.getByText("Công ty Mình"));
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
