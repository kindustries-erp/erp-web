import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GoodsReceiptInvoiceCell } from "./GoodsReceiptInvoiceCell";

const line = {
  itemCode: "A",
  itemName: "A",
  unit: "Cái",
  qtyReceived: "1",
  unitCost: "1",
  amount: "1",
  notes: "",
};

describe("GoodsReceiptInvoiceCell", () => {
  it("chỉ hiện nhãn, không có ô chọn; dòng mới là chờ hóa đơn", () => {
    render(<GoodsReceiptInvoiceCell line={line} />);
    expect(screen.getByText("Chờ hóa đơn")).toBeDefined();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("trạng thái từ API thắng giá trị khai lúc nhập", () => {
    render(
      <GoodsReceiptInvoiceCell
        line={{ ...line, hasInvoice: false, invoiceStatus: "INVOICED" }}
      />,
    );
    expect(screen.getByText("Đã có hóa đơn")).toBeDefined();
  });

  it("phiếu cũ khai không có hóa đơn giữ nguyên", () => {
    render(<GoodsReceiptInvoiceCell line={{ ...line, hasInvoice: false }} />);
    expect(screen.getByText("Không có hóa đơn")).toBeDefined();
  });
});
