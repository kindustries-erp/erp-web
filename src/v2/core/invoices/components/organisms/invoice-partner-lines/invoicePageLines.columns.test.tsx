import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoicePartnerLine } from "../../../domain/invoice.types";
import {
  buildInvoicePageItemColumns,
  buildInvoicePageLineColumns,
} from "./invoicePageLines.columns";
import { buildInvoicePartnerLineColumns } from "./invoicePartnerLines.columns";

const t = (key: string, fallback?: unknown) =>
  typeof fallback === "string" ? fallback : key;
const columns = buildInvoicePageLineColumns(t, {
  direction: "OUT",
  onOpenInvoice: vi.fn(),
});
const show = (key: string, over: Partial<InvoicePartnerLine>) =>
  render(
    <>
      {columns
        .find((c) => c.key === key)!
        .cell({ isCounted: true, ...over } as InvoicePartnerLine, 0)}
    </>,
  );

describe("cột bảng kê HHDV của trang", () => {
  it("thêm Kỳ, đối tác, MST, trạng thái, chi nhánh; bảng trong drawer giữ nguyên", () => {
    const drawer = buildInvoicePartnerLineColumns(t, vi.fn()).map((c) => c.key);
    const page = columns.map((c) => c.key);
    expect(page.slice(0, 5)).toEqual([
      "periodDate",
      "invoiceDate",
      "invoiceNo",
      "partner",
      "taxCode",
    ]);
    expect(page.slice(-2)).toEqual(["taxInvoiceStatus", "branchIds"]);
    expect(page.filter((key) => !drawer.includes(key))).toHaveLength(5);
  });

  it("tên cột đối tác theo chiều hóa đơn", () => {
    const label = (direction: "IN" | "OUT") =>
      buildInvoicePageLineColumns(t, {
        direction,
        onOpenInvoice: vi.fn(),
      }).find((c) => c.key === "partner")?.label;
    expect(label("IN")).toBe("Bên bán");
    expect(label("OUT")).toBe("Bên mua");
  });

  it("hiện trạng thái và tên chi nhánh, thiếu thì gạch ngang", () => {
    show("taxInvoiceStatus", { taxInvoiceStatus: 4 });
    expect(screen.getByText("Bị thay thế")).toBeInTheDocument();
    show("taxInvoiceStatus", { taxInvoiceStatus: 3 });
    expect(screen.getByText("Điều chỉnh")).toBeInTheDocument();
    show("branchIds", {
      branchIds: ["b1"],
      branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
    });
    expect(screen.getByText(/Phổ Quang/)).toBeInTheDocument();
    show("branchIds", {});
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("bảng theo mặt hàng có Kỳ và ngày hóa đơn gần nhất để lọc", () => {
    expect(buildInvoicePageItemColumns(t).map((c) => c.key)).toEqual(
      expect.arrayContaining(["periodDate", "invoiceDate"]),
    );
  });
});
