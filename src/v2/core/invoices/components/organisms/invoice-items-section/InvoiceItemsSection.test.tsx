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
      "—",
      "—",
      "—",
      "—",
      "—",
    ]);
    expect(cells(line)).toEqual([
      "2",
      "Bìa nhựa 12 ngănPT-BÌA NHỰA 12 NGĂN",
      "CÁI",
      "2",
      "63.546,5",
      "127.093",
      "8%",
    ]);
  });

  it("phần tổng lấy từ đầu hóa đơn, không cộng từ dòng", () => {
    renderSection({ items: [mockLine()] });
    expect(screen.getByText(/^140\.377/)).toBeInTheDocument();
    expect(screen.getByText(/^151\.607/)).toBeInTheDocument();
  });

  it("cột Chiết khấu chỉ có khi có dòng chiết khấu", () => {
    const { unmount } = renderSection({ items: [mockLine()] });
    expect(
      screen.queryByRole("columnheader", { name: "Chiết khấu" }),
    ).toBeNull();
    unmount();
    renderSection({ items: [mockLine({ discountAmount: 5000 })] });
    expect(
      screen.getByRole("columnheader", { name: "Chiết khấu" }),
    ).toBeInTheDocument();
    expect(screen.getByText("5.000")).toBeInTheDocument();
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
