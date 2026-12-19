import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@/v2/core/invoices/locales/invoices.locale";
import type { InvoiceRow } from "@/v2/core/invoices/domain/invoice.types";
import { buildInvoiceColumns } from "./invoiceShape.columns";

const sampleRow: InvoiceRow = {
  id: "inv-1",
  direction: "IN",
  invoiceNo: "0000123",
  serialNo: "1C26TGA",
  invoiceDate: "2026-10-01",
  partner: "Công ty A",
  taxCode: "0101010101",
  taxTab: "new",
  branchId: "b1",
  branchIds: ["b1"],
  branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
  preVat: 1000,
  vat: 100,
  total: 1100,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
};

describe("buildInvoiceColumns", () => {
  it("uses V2InvoiceNoCell for invoiceNo and real branch options for branchIds", () => {
    const branchOptions = [{ value: "b1", label: "Phổ Quang" }];
    const cols = buildInvoiceColumns("overview", vi.fn(), "IN", {
      branchOptions,
      branchMap: new Map([["b1", { id: "b1", code: "PQ", name: "Phổ Quang" }]]),
    });

    const invoiceNoCol = cols.find((c) => c.key === "invoiceNo");
    const branchCol = cols.find((c) => c.key === "branchIds");

    expect(branchCol?.filter?.filterOptions).toEqual(branchOptions);
    expect(branchCol?.filter?.showBlankOption).toBe(true);

    render(
      <>
        {invoiceNoCol?.cell?.(sampleRow, 0)}
        {branchCol?.cell?.(sampleRow, 0)}
      </>,
    );

    expect(screen.getByText("0000123")).toBeInTheDocument();
    expect(screen.getByText("1C26TGA")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy Số HĐ" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Phổ Quang")).toBeInTheDocument();
  });

  const column = (key: string) =>
    buildInvoiceColumns("overview", vi.fn()).find((c) => c.key === key)!;

  it("đọc ngang khớp: tiền hàng − chiết khấu (số như XML) = tiền trước thuế", () => {
    const row = { ...sampleRow, preVat: 10_000, discountAmount: 2_000 };
    const read = (key: string) => Number(column(key).accessor?.(row));
    expect(read("grossAmount")).toBe(12_000);
    expect(read("discountAmount")).toBe(2_000);
    expect(read("grossAmount") - read("discountAmount")).toBe(
      read("preVatAmount"),
    );
  });

  it("hóa đơn bị thay thế gạch ngang và tính 0 khi cộng", () => {
    const row = { ...sampleRow, taxInvoiceStatus: 4 };
    const total = column("totalAmount");
    render(<>{total.cell?.(row, 0)}</>);
    expect(screen.getByText(/1\.100/)).toHaveClass("line-through");
    expect(total.summary?.accessor?.(row)).toBe(0);
    expect(total.summary?.accessor?.(sampleRow)).toBe(1100);
  });

  it("cột trạng thái lọc được hóa đơn đã hủy", () => {
    const options = column("taxInvoiceStatus").filter?.filterOptions;
    expect(options).toContainEqual({ value: "6", label: "Đã hủy" });
  });
});
