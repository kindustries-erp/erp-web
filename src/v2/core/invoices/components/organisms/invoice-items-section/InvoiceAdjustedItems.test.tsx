import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoiceItemsSection } from "./InvoiceItemsSection";
import {
  mockAdjustedLines,
  mockInvoice,
  mockLine,
  mockNoteLine,
} from "./InvoiceItemsSection.mock";

const cells = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

describe("InvoiceItemsSection sau điều chỉnh", () => {
  it("điều chỉnh đơn giá chỉ đổi tiền; dòng không bị điều chỉnh giữ nguyên", () => {
    render(
      <InvoiceItemsSection
        invoice={mockInvoice}
        state={{
          items: [mockLine(), mockLine({ id: "i2" }), mockNoteLine],
          adjusted: mockAdjustedLines,
        }}
      />,
    );
    const table = screen.getByRole("table", { name: /Bảng kê chi tiết/ });
    const [, changed, kept, note, footer] = within(table).getAllByRole("row");
    expect(cells(changed).slice(-4)).toEqual(["—", "2", "-10.800", "126.460"]);
    expect(cells(kept).slice(-4)).toEqual(["—", "2", "—", "137.260"]);
    expect(cells(note).slice(-4)).toEqual(["—", "—", "—", "—"]);
    expect(cells(footer).slice(-2)).toEqual(["-16.500", "135.107"]);
  });

  it("dòng không khớp và phần không ghi dòng hàng được liệt kê riêng", () => {
    render(
      <InvoiceItemsSection
        invoice={mockInvoice}
        state={{ items: [mockLine()], adjusted: mockAdjustedLines }}
      />,
    );
    const box = within(screen.getByTestId("invoice-adjusted-unmatched"));
    const [, line, rest] = box.getAllByRole("row");
    expect(cells(line)).toEqual([
      "1840",
      "Phí vận chuyển",
      "LẦN",
      "-1",
      "-5.400",
    ]);
    expect(cells(rest)).toEqual([
      "1840",
      "Phần không ghi trên dòng hàng",
      "—",
      "—",
      "-300",
    ]);
  });

  it("chưa ghép điều chỉnh nào thì không thêm cột", () => {
    render(
      <InvoiceItemsSection
        invoice={mockInvoice}
        state={{
          items: [mockLine()],
          adjusted: { lines: [], unmatched: [], adjustments: [] },
        }}
      />,
    );
    expect(screen.getAllByRole("columnheader")).toHaveLength(10);
    expect(screen.queryByTestId("invoice-adjusted-unmatched")).toBeNull();
  });
});
