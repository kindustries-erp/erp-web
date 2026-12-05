import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import { CashflowPartnerAutocomplete } from "./CashflowPartnerAutocomplete";

const partners = [
  {
    id: "p1",
    name: "Anh Tú",
    payerType: "KH",
    bankBin: "970436",
    bankCode: "VCB",
    accountNumber: "0123456789",
    accountName: "NGUYEN ANH TU",
    useCount: 2,
    lastUsedAt: null,
  },
];

describe("CashflowPartnerAutocomplete", () => {
  it("ô cao 32px (h-8) như các ô khác của form", () => {
    render(
      <CashflowPartnerAutocomplete
        value=""
        onChange={vi.fn()}
        partners={partners}
        onSelect={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("combobox", { name: "Đối tượng" }).className,
    ).toMatch(/\bh-8\b/);
  });

  it("gõ thì báo tên + chữ tìm; chọn gợi ý trả về đúng đối tượng", () => {
    const onChange = vi.fn();
    const onSearchChange = vi.fn();
    const onSelect = vi.fn();
    render(
      <CashflowPartnerAutocomplete
        value="tu"
        onChange={onChange}
        onSearchChange={onSearchChange}
        partners={partners}
        onSelect={onSelect}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Đối tượng" });
    fireEvent.change(input, { target: { value: "anh" } });
    expect(onChange).toHaveBeenCalledWith("anh");
    expect(onSearchChange).toHaveBeenCalledWith("anh");
    fireEvent.focus(input);
    expect(
      screen.getByText("VCB - 0123456789 - NGUYEN ANH TU"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText("Anh Tú"));
    expect(onSelect).toHaveBeenCalledWith(partners[0]);
  });

  it("gõ số TK vẫn ra gợi ý (lọc theo dòng phụ)", () => {
    render(
      <CashflowPartnerAutocomplete
        value="01234"
        onChange={vi.fn()}
        partners={partners}
        onSelect={vi.fn()}
      />,
    );
    fireEvent.focus(screen.getByRole("combobox"));
    expect(screen.getByText("Anh Tú")).toBeInTheDocument();
  });
});
