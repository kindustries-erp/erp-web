import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoicePartnerLine } from "../../../domain/invoice.types";
import { buildInvoicePartnerLineColumns } from "./invoicePartnerLines.columns";

const line = (over: Partial<InvoicePartnerLine> = {}): InvoicePartnerLine => ({
  id: "l1",
  invoiceId: "i1",
  invoiceNo: "1474",
  serialNo: "C26TAA",
  invoiceDate: "2026-12-01",
  isCounted: true,
  lineNo: 1,
  itemCode: "A1",
  description: "Lốp xe",
  unit: "Cái",
  quantity: 2,
  unitPrice: 500.5,
  preVatAmount: 1001,
  discountAmount: 0,
  vatRate: 0.08,
  vatAmount: 80,
  totalAmount: 1081,
  computedFields: [],
  ...over,
});

const onOpen = vi.fn();
const columns = buildInvoicePartnerLineColumns(
  (_k, fallback) => fallback ?? _k,
  onOpen,
);
const column = (key: string) => columns.find((c) => c.key === key)!;
const show = (key: string, row: InvoicePartnerLine) =>
  render(<>{column(key).cell(row, 0)}</>);

describe("buildInvoicePartnerLineColumns", () => {
  it("bấm số hóa đơn mở đúng hóa đơn của dòng", () => {
    show("invoiceNo", line());
    fireEvent.click(screen.getByRole("button", { name: "1474" }));
    expect(onOpen).toHaveBeenCalledWith("i1");
  });

  it("hóa đơn bị thay thế/hủy: gạch ngang và không cộng vào tổng", () => {
    const row = line({ isCounted: false });
    show("totalAmount", row);
    expect(screen.getByText("1.081")).toHaveClass("line-through");
    expect(column("totalAmount").summary?.accessor?.(row)).toBe(0);
    expect(column("totalAmount").summary?.accessor?.(line())).toBe(1081);
  });

  it("số tự tính có cảnh báo, số gốc thì không", () => {
    const row = line({ computedFields: ["vatAmount"] });
    show("vatAmount", row);
    show("totalAmount", row);
    expect(screen.getByTestId("invoice-computed-vatAmount")).toBeVisible();
    expect(
      screen.queryByTestId("invoice-computed-totalAmount"),
    ).not.toBeInTheDocument();
  });

  it("chiết khấu là số âm ở cột tiền; thuế suất hiện phần trăm hoặc nhãn gốc", () => {
    show("preVatAmount", line({ lineKind: "DISCOUNT", preVatAmount: -1001 }));
    expect(screen.getByText("-1.001")).toBeInTheDocument();
    show("vatRate", line());
    expect(screen.getByText("8%")).toBeInTheDocument();
    show("vatRate", line({ vatRate: 0, vatRateLabel: "KCT" }));
    expect(screen.getByText("KCT")).toBeInTheDocument();
    expect(column("vatRate").filter?.formatOptionLabel?.("8.00")).toBe("8%");
  });

  it("dòng ghi chú hiện gạch ngang thay cho số 0", () => {
    show(
      "totalAmount",
      line({ quantity: 0, unitPrice: 0, preVatAmount: 0, totalAmount: 0 }),
    );
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
