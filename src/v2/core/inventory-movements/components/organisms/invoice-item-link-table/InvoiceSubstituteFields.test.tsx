import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceOffsetCandidate } from "../../../domain/invoiceStock";
import {
  InvoiceSubstituteFields,
  isSubstituteValid,
  maxOffsetQty,
} from "./InvoiceSubstituteFields";

const candidate = {
  id: "rl-1",
  receiptNo: "PNK-001",
  supplierName: "NCC A",
  unit: "Cái",
  maxOffsetQty: 4,
  sameSupplier: false,
} as InvoiceOffsetCandidate;
const off = { substitute: false, receiptLineId: "", qty: "" };
const on = { substitute: true, receiptLineId: "", qty: "" };

describe("InvoiceSubstituteFields", () => {
  it("bật cờ thay thế thì báo lên và xóa lựa chọn phiếu nhập", () => {
    const onChange = vi.fn();
    render(
      <InvoiceSubstituteFields value={off} onChange={onChange} lineQty={5} />,
    );
    expect(screen.queryByText(/theo món ghi trên hóa đơn/)).toBeNull();
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith({ ...on, invoiceItemCode: "" });
  });

  it("đang thay thế, không truyền gợi ý thì chỉ hiện ghi chú, không có phần bù", () => {
    render(
      <InvoiceSubstituteFields value={on} onChange={vi.fn()} lineQty={5} />,
    );
    expect(screen.getByText(/theo món ghi trên hóa đơn/)).toBeTruthy();
    expect(screen.queryByTestId("invoice-substitute-offset")).toBeNull();
  });

  it("không có dòng phiếu nhập nào còn bù được thì báo rõ", () => {
    render(
      <InvoiceSubstituteFields
        value={on}
        onChange={vi.fn()}
        lineQty={5}
        candidates={[]}
      />,
    );
    expect(screen.getByText(/không có dòng phiếu nhập/)).toBeTruthy();
  });

  it("đã chọn phiếu nhập thì hiện ô số lượng, trần và cảnh báo khác nhà cung cấp", () => {
    const onChange = vi.fn();
    const value = { substitute: true, receiptLineId: "rl-1", qty: "4" };
    render(
      <InvoiceSubstituteFields
        value={value}
        onChange={onChange}
        lineQty={5}
        candidates={[candidate]}
      />,
    );
    expect(screen.getByText(/tối đa 4 Cái/).textContent).toContain(
      "nhà cung cấp của phiếu nhập",
    );
    fireEvent.change(screen.getByLabelText("Số lượng bù"), {
      target: { value: "2" },
    });
    expect(onChange).toHaveBeenCalledWith({ ...value, qty: "2" });
  });

  it("trần bù không vượt dòng hóa đơn và phần còn của phiếu nhập", () => {
    expect(maxOffsetQty(5, candidate)).toBe(4);
    expect(maxOffsetQty(3, candidate)).toBe(3);
    expect(maxOffsetQty(3)).toBe(0);
  });

  it("số bù hợp lệ khi lớn hơn 0 và không vượt trần; không chọn phiếu nhập thì luôn hợp lệ", () => {
    const pick = (qty: string) => ({
      substitute: true,
      receiptLineId: "rl-1",
      qty,
    });
    expect(isSubstituteValid(on, 5, [candidate])).toBe(true);
    expect(isSubstituteValid(pick("4"), 5, [candidate])).toBe(true);
    expect(isSubstituteValid(pick("5"), 5, [candidate])).toBe(false);
    expect(isSubstituteValid(pick("0"), 5, [candidate])).toBe(false);
    expect(isSubstituteValid(pick(""), 5, [candidate])).toBe(false);
  });
});

describe("InvoiceSubstituteFields: món trên hóa đơn và hàng đã xuất", () => {
  it("có danh sách món chỉ trên hóa đơn thì hiện ô chọn, không truyền thì ẩn", () => {
    const { rerender } = render(
      <InvoiceSubstituteFields
        value={on}
        onChange={vi.fn()}
        lineQty={5}
        invoiceItems={[{ itemCode: "HD-1", itemName: "Lọc gió" }]}
      />,
    );
    expect(screen.getByLabelText("Món trên hóa đơn")).toBeTruthy();
    rerender(
      <InvoiceSubstituteFields value={on} onChange={vi.fn()} lineQty={5} />,
    );
    expect(screen.queryByLabelText("Món trên hóa đơn")).toBeNull();
  });

  it("dòng phiếu nhập có hàng đã xuất: báo phần đó chỉ chuyển sổ kế toán", () => {
    render(
      <InvoiceSubstituteFields
        value={{ substitute: true, receiptLineId: "rl-1", qty: "3" }}
        onChange={vi.fn()}
        lineQty={5}
        candidates={[{ ...candidate, issuedQty: 2 }]}
      />,
    );
    expect(screen.getByText(/chỉ chuyển sổ kế toán/)).toBeTruthy();
  });
});
