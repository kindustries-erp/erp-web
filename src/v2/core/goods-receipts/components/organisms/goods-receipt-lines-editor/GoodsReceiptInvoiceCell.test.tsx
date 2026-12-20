import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
const base = {
  index: 0,
  viewing: false,
  t: (key: string, fallback?: string) => fallback ?? key,
  onUpdate: vi.fn(),
  onRemove: vi.fn(),
};

describe("GoodsReceiptInvoiceCell", () => {
  it("chọn Không thì ghi hasInvoice=false cho đúng dòng", async () => {
    const onPatch = vi.fn();
    render(<GoodsReceiptInvoiceCell {...base} line={line} onPatch={onPatch} />);
    await userEvent.click(screen.getByLabelText("Hóa đơn 1"));
    await userEvent.click(await screen.findByText("Không"));
    expect(onPatch).toHaveBeenCalledWith(0, { hasInvoice: false });
  });

  it("chế độ xem chỉ hiện nhãn", () => {
    render(
      <GoodsReceiptInvoiceCell
        {...base}
        viewing
        line={{ ...line, hasInvoice: false }}
        onPatch={vi.fn()}
      />,
    );
    expect(screen.getByText("Không")).toBeDefined();
    expect(screen.queryByLabelText("Hóa đơn 1")).toBeNull();
  });
});
