import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyStockTransferForm } from "../../../domain/stockTransfer";
import { StockTransferHint } from "./StockTransferHint";

const form = {
  ...emptyStockTransferForm("2026-12-25"),
  branchId: "b1",
  toBranchId: "b1",
  fromWarehouseId: "w-main",
  toWarehouseId: "w-shop",
};
const t = (key: string, fallback?: string) => fallback ?? key;

describe("StockTransferHint", () => {
  it("chưa chọn đủ hai kho thì không nhắc", () => {
    const { container } = render(
      <StockTransferHint form={{ ...form, toWarehouseId: "" }} t={t} />,
    );
    expect(container.textContent).toBe("");
  });

  it("cùng chi nhánh nhắc ghi sổ một lần, khác chi nhánh nhắc hai bước", () => {
    render(<StockTransferHint form={form} t={t} />);
    expect(screen.getByText(/ghi sổ một lần/)).toBeTruthy();
    render(<StockTransferHint form={{ ...form, toBranchId: "b2" }} t={t} />);
    expect(screen.getByText(/bên gửi bấm Gửi hàng/)).toBeTruthy();
  });

  it("đang chuyển thì nhắc bên nhận xác nhận, đã ghi sổ thì thôi", () => {
    render(<StockTransferHint form={form} status="SENT" t={t} />);
    expect(screen.getByText(/Hàng đang trên đường/)).toBeTruthy();
    const { container } = render(
      <StockTransferHint form={form} status="POSTED" t={t} />,
    );
    expect(container.textContent).toBe("");
  });
});
