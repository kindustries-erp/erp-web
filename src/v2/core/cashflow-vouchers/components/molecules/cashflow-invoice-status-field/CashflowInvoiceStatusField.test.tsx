import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import {
  invoiceStatusOf,
  isCashflowInvoiceStatus,
} from "../../../domain/value-objects/cashflowInvoiceStatus";
import { CashflowInvoiceStatusField } from "./CashflowInvoiceStatusField";

describe("CashflowInvoiceStatusField", () => {
  it("suy trạng thái từ invoiceStatus, dòng cũ suy từ hasInvoice", () => {
    expect(
      invoiceStatusOf({ invoiceStatus: "PENDING", hasInvoice: true }),
    ).toBe("PENDING");
    expect(invoiceStatusOf({ hasInvoice: true })).toBe("HAS");
    expect(invoiceStatusOf({ hasInvoice: false })).toBe("NONE");
    expect(
      invoiceStatusOf({ invoiceStatus: null, hasInvoice: null }),
    ).toBeNull();
    expect(isCashflowInvoiceStatus("YES")).toBe(false);
  });

  it("hiện 3 lựa chọn và báo giá trị đã chọn", () => {
    const onChange = vi.fn();
    render(<CashflowInvoiceStatusField value={null} onChange={onChange} />);
    fireEvent.click(screen.getByRole("combobox", { name: "Hóa đơn" }));
    expect(screen.getByText("Có HĐ")).toBeTruthy();
    expect(screen.getByText("Không HĐ")).toBeTruthy();
    fireEvent.click(screen.getByText("Chưa có HĐ"));
    expect(onChange).toHaveBeenCalledWith("PENDING");
  });
});
