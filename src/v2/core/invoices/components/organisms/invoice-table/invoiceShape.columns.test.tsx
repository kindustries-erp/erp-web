import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@/v2/core/invoices/locales/invoices.locale";
import type {
  InvoiceDirection,
  InvoiceRow,
  InvoiceView,
} from "@/v2/core/invoices/domain/invoice.types";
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
    const serialCol = cols.find((c) => c.key === "serialNo");

    expect(branchCol?.filter?.filterOptions).toEqual(branchOptions);
    expect(branchCol?.filter?.showBlankOption).toBe(true);

    render(
      <>
        {invoiceNoCol?.cell?.(sampleRow, 0)}
        {serialCol?.cell?.(sampleRow, 0)}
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

  it("đọc ngang khớp: tổng ± điều chỉnh = sau điều chỉnh; trừ đã thu ra còn lại", () => {
    const row = {
      ...sampleRow,
      adjustmentAmount: -100,
      effectiveAmount: 1000,
      netOffAmount: 400,
      remainingAmount: 600,
      overpaidAmount: 0,
    };
    const read = (key: string) => Number(column(key).accessor?.(row));
    expect(read("totalAmount") + read("adjustmentAmount")).toBe(
      read("effectiveAmount"),
    );
    expect(read("effectiveAmount") - read("netOffAmount")).toBe(
      read("remainingAmount"),
    );
  });

  it("hóa đơn điều chỉnh đã ghép trỏ về HĐ gốc và không cộng lần hai", () => {
    const onOpen = vi.fn();
    const cols = buildInvoiceColumns("overview", onOpen);
    const row = {
      ...sampleRow,
      total: -500,
      taxInvoiceStatus: 3,
      effectiveAmount: 0,
      remainingAmount: 0,
      relations: [
        {
          role: "ADJUSTS" as const,
          id: "o",
          invoiceNo: "1827",
          matchId: "m",
        },
      ],
    };
    const of = (key: string) => cols.find((c) => c.key === key)!;
    render(<>{of("adjustmentAmount").cell?.(row, 0)}</>);
    fireEvent.click(screen.getByRole("button", { name: "→ HĐ 1827" }));
    expect(onOpen).toHaveBeenCalledWith("o");
    expect(of("effectiveAmount").summary?.accessor?.(row)).toBe(0);
  });

  const visible = (view: InvoiceView, direction: InvoiceDirection = "IN") =>
    buildInvoiceColumns(view, vi.fn(), direction)
      .filter((c) => !c.defaultHidden)
      .map((c) => c.key);

  it("Tổng quan ẩn ký hiệu, phân loại, tài khoản và cụm thu chi", () => {
    expect(visible("overview")).toEqual([
      "invoiceDate",
      "invoiceNo",
      "partner",
      "taxCode",
      "pdfStatus",
      "grossAmount",
      "discountAmount",
      "preVatAmount",
      "vatAmount",
      "totalAmount",
      "adjustmentAmount",
      "effectiveAmount",
      "taxInvoiceStatus",
      "posting",
      "branchIds",
    ]);
  });

  it("Kiểm toán có hạch toán và công nợ; biển số, lệnh thanh toán chỉ ở bán ra", () => {
    const expected = (outOnly: string[]) => [
      "invoiceDate",
      "invoiceNo",
      "serialNo",
      "partner",
      "taxCode",
      "pdfStatus",
      "category",
      "categoryGroup",
      "accounting",
      "totalAmount",
      "adjustmentAmount",
      "effectiveAmount",
      "netOffAmount",
      "remainingAmount",
      "overpaidAmount",
      "taxInvoiceStatus",
      "posting",
      ...outOnly,
      "branchIds",
      "note",
    ];
    expect(visible("audit")).toEqual(expected([]));
    expect(visible("audit", "OUT")).toEqual(
      expected(["settlementOrder", "licensePlate"]),
    );
  });

  it("Thuế đọc liền trước thuế, thuế suất, thuế, tổng", () => {
    const expected = [
      "invoiceDate",
      "invoiceNo",
      "serialNo",
      "partner",
      "taxCode",
      "preVatAmount",
      "vatRate",
      "vatAmount",
      "totalAmount",
      "taxInvoiceStatus",
      "pdfStatus",
      "branchIds",
      "note",
    ];
    expect(visible("tax")).toEqual(expected);
    expect(visible("tax", "OUT")).toEqual(expected);
  });

  it("chế độ xem nào cũng đủ cột để bật lại, cột ẩn không lên thẻ mobile", () => {
    const keys = (view: InvoiceView) =>
      buildInvoiceColumns(view, vi.fn(), "OUT")
        .map((c) => c.key)
        .sort();
    expect(keys("audit")).toEqual(keys("overview"));
    expect(keys("tax")).toEqual(keys("overview"));
    for (const col of buildInvoiceColumns("overview", vi.fn()))
      if (col.defaultHidden) expect(col.mobileSlot).toBe("hidden");
  });

  it("chế độ đối soát không lặp cột công nợ", () => {
    const keys = buildInvoiceColumns("audit", vi.fn()).map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("overpaidAmount");
  });

  it("cột PDF gốc có ở mọi chế độ xem và hiện theo file thật, không theo nguồn", () => {
    for (const view of ["overview", "audit", "tax"] as const)
      expect(
        buildInvoiceColumns(view, vi.fn()).filter((c) => c.key === "pdfStatus"),
      ).toHaveLength(1);
    const cell = column("pdfStatus").cell;
    render(
      <>
        {cell?.({ ...sampleRow, pdfStatus: "AVAILABLE", pdfSource: null }, 0)}
        {cell?.(
          { ...sampleRow, pdfStatus: "FAILED", pdfError: "Captcha sai" },
          1,
        )}
        {cell?.(sampleRow, 2)}
      </>,
    );
    expect(screen.getByText("Đã có")).toBeInTheDocument();
    expect(screen.getByTitle("Captcha sai")).toHaveTextContent("Tải lỗi");
    expect(screen.getByText("Chưa có")).toBeInTheDocument();
  });

  it("cột trạng thái lọc được hóa đơn đã hủy", () => {
    const options = column("taxInvoiceStatus").filter?.filterOptions;
    expect(options).toContainEqual({ value: "6", label: "Đã hủy" });
  });

  it("thuế suất hiện theo phần trăm dù API trả 0.08 hay 8", () => {
    const cell = buildInvoiceColumns("tax", vi.fn()).find(
      (c) => c.key === "vatRate",
    )?.cell;
    render(
      <>
        <div data-testid="fraction">
          {cell?.({ ...sampleRow, vatRate: 0.08 }, 0)}
        </div>
        <div data-testid="percent">
          {cell?.({ ...sampleRow, vatRate: 8 }, 0)}
        </div>
      </>,
    );
    expect(screen.getByTestId("fraction")).toHaveTextContent(/^8%$/);
    expect(screen.getByTestId("percent")).toHaveTextContent(/^8%$/);
  });
});
