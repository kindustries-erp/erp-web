import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { InvoicePartnerItem } from "../../../domain/invoicePartnerInsights.types";
import { buildInvoicePartnerItemColumns } from "./invoicePartnerItems.columns";

const item: InvoicePartnerItem = {
  id: "k1",
  itemCode: null,
  description: "Lốp xe",
  unit: "Cái",
  quantity: 2.5,
  averageUnitPrice: null,
  preVatAmount: -1000,
  vatAmount: -80,
  totalAmount: -1080,
  lineCount: 3,
};
const columns = buildInvoicePartnerItemColumns((k, fallback) => fallback ?? k);
const column = (key: string) => columns.find((c) => c.key === key)!;

describe("buildInvoicePartnerItemColumns", () => {
  it("đủ chín cột của bảng kê theo mặt hàng, tổng lấy ở các cột số", () => {
    expect(columns.map((c) => c.key)).toEqual([
      "itemCode",
      "description",
      "unit",
      "quantity",
      "averageUnitPrice",
      "preVatAmount",
      "vatAmount",
      "totalAmount",
      "lineCount",
    ]);
    expect(columns.filter((c) => c.summary).map((c) => c.key)).toEqual([
      "quantity",
      "preVatAmount",
      "vatAmount",
      "totalAmount",
      "lineCount",
    ]);
  });

  it("không có đơn giá bình quân hoặc mã hàng thì hiện gạch ngang, số âm giữ dấu", () => {
    render(
      <>
        {column("averageUnitPrice").cell(item, 0)}
        {column("itemCode").cell(item, 0)}
        {column("totalAmount").cell(item, 0)}
        {column("quantity").cell(item, 0)}
      </>,
    );
    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.getByText("-1.080")).toBeInTheDocument();
    expect(screen.getByText("2,5")).toBeInTheDocument();
  });

  it("đơn giá bình quân làm tròn 2 chữ số", () => {
    render(
      <>
        {column("averageUnitPrice").cell(
          { ...item, averageUnitPrice: 1771849.1726 },
          0,
        )}
      </>,
    );
    expect(screen.getByText("1.771.849,17")).toBeInTheDocument();
  });
});
