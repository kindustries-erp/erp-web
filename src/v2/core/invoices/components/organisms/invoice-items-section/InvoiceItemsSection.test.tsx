import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceItemsSection } from "./InvoiceItemsSection";
import {
  mockInvoice,
  mockLine,
  mockNoteLine,
} from "./InvoiceItemsSection.mock";
import type { InvoiceItemsState } from "./InvoiceItemsSection.type";
import { formatInvoiceLineNumber, toVatPercent } from "./invoiceItems.rule";

const renderSection = (state: InvoiceItemsState, invoice = mockInvoice) =>
  render(<InvoiceItemsSection invoice={invoice} state={state} />);

const cells = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

describe("InvoiceItemsSection", () => {
  it("hiện đủ cột, giữ thứ tự, dòng ghi chú hiện gạch ngang", () => {
    renderSection({ items: [mockNoteLine, mockLine()] });
    const [, note, line] = screen.getAllByRole("row");
    expect(cells(note)).toEqual([
      "1",
      "SỬA XE 51H21959 QT GR-PDV2612-0024",
      ...Array<string>(8).fill("—"),
    ]);
    expect(cells(line)).toEqual([
      "2",
      "Bìa nhựa 12 ngănPT-BÌA NHỰA 12 NGĂN",
      "CÁI",
      "2",
      "63.546,5",
      "0",
      "8%",
      "10.167",
      "127.093",
      "137.260",
    ]);
  });

  it("Tổng cộng lấy từ đầu hóa đơn; dòng lệch tổng thì có ghi chú", () => {
    const { unmount } = renderSection({ items: [mockLine()] });
    const rows = screen.getAllByRole("row");
    expect(cells(rows[rows.length - 1])).toEqual([
      "",
      "Tổng cộng",
      "0",
      "",
      "11.230",
      "140.377",
      "151.607",
    ]);
    expect(screen.getByTestId("invoice-items-mismatch")).toHaveTextContent(
      "-14.347",
    );
    unmount();
    renderSection({ items: [mockLine({ totalAmount: 151607 })] });
    expect(screen.queryByTestId("invoice-items-mismatch")).toBeNull();
  });

  it("cột chiết khấu giữ số dương như XML, riêng dòng loại chiết khấu là số âm", () => {
    renderSection(
      {
        items: [
          mockLine({ discountAmount: 5000 }),
          mockLine({
            id: "ck",
            lineKind: "DISCOUNT",
            preVatAmount: 200,
            vatAmount: 16,
            totalAmount: 216,
          }),
        ],
      },
      { ...mockInvoice, discountAmount: 5200 },
    );
    for (const text of ["5.000", "-200", "-16", "-216", "5.200"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it("chỉ ô tự tính có cảnh báo, dưới bảng có chú thích số ô", () => {
    renderSection({
      items: [
        mockLine(),
        mockLine({ id: "i2", computedFields: ["vatAmount", "totalAmount"] }),
      ],
    });
    expect(screen.getAllByTestId("invoice-computed-vatAmount")).toHaveLength(1);
    expect(screen.getAllByTestId("invoice-computed-totalAmount")).toHaveLength(
      1,
    );
    expect(screen.queryByTestId("invoice-computed-unitPrice")).toBeNull();
    expect(screen.getByTestId("invoice-items-computed-note")).toHaveTextContent(
      "2 ô",
    );
  });

  it("thuế suất chữ giữ nhãn gốc", () => {
    renderSection({ items: [mockLine({ vatRate: 0, vatRateLabel: "KKKNT" })] });
    expect(screen.getByText("KKKNT")).toBeInTheDocument();
  });

  it("không có dòng thì báo trống", () => {
    renderSection({ items: [] });
    expect(screen.getByText("Hóa đơn chưa có dòng hàng")).toBeInTheDocument();
  });

  it("đang tải hoặc lỗi thì không báo trống, lỗi có nút thử lại", () => {
    const { unmount } = renderSection({ loading: true });
    expect(screen.queryByText("Hóa đơn chưa có dòng hàng")).toBeNull();
    expect(screen.getAllByText("Đang tải dòng hàng").length).toBeGreaterThan(0);
    unmount();

    const onRetry = vi.fn();
    renderSection({ error: "Mất kết nối", onRetry });
    expect(screen.getByText("Mất kết nối")).toBeInTheDocument();
    expect(screen.queryByText("Hóa đơn chưa có dòng hàng")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("invoiceItems.rule", () => {
  it("quy thuế suất thập phân về phần trăm, giữ KCT/KTT và số đã là phần trăm", () => {
    expect([0.08, 0.1, 0.05, 8, 0, -1, -2, null].map(toVatPercent)).toEqual([
      8,
      10,
      5,
      8,
      0,
      -1,
      -2,
      null,
    ]);
  });

  it("giữ đủ 4 chữ số thập phân", () => {
    expect(formatInvoiceLineNumber(1234.5678)).toBe("1.234,5678");
    expect(formatInvoiceLineNumber(null)).toBe("—");
  });
});
