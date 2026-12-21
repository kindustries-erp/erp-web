import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import { InvoiceItemLinkMatchModal } from "./InvoiceItemLinkMatchModal";

const row = {
  id: "line-1",
  invoiceNo: "0001234",
  direction: "IN",
  description: "Má phanh trước",
  unit: "Bộ",
  qty: 4,
  status: "PENDING",
  itemCode: null,
  itemName: null,
} as InvoiceItemLinkRow;

describe("InvoiceItemLinkMatchModal", () => {
  it("không có dòng thì không hiện", () => {
    render(
      <InvoiceItemLinkMatchModal
        row={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.queryByText("Ghép dòng hóa đơn với mã hàng")).toBeNull();
  });

  it("hiện tên hàng trên hóa đơn; chưa nhập mã thì nút Ghép bị khóa", () => {
    render(
      <InvoiceItemLinkMatchModal
        row={row}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByText("Má phanh trước")).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Ghép" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("nhập mã rồi bấm Ghép thì gửi mã đã cắt khoảng trắng", () => {
    const onSubmit = vi.fn();
    render(
      <InvoiceItemLinkMatchModal
        row={row}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(screen.getByLabelText("Mã hàng trong danh mục"), {
      target: { value: " PT-001 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ghép" }));
    expect(onSubmit).toHaveBeenCalledWith("PT-001");
  });

  it("dòng đã ghép thì điền sẵn mã hiện tại", () => {
    render(
      <InvoiceItemLinkMatchModal
        row={{ ...row, itemCode: "PT-009", itemName: "Má phanh Vios" }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(
      (screen.getByLabelText("Mã hàng trong danh mục") as HTMLInputElement)
        .value,
    ).toBe("PT-009");
    expect(screen.getByText("Má phanh Vios")).toBeTruthy();
  });

  it("bấm Hủy thì đóng", () => {
    const onClose = vi.fn();
    render(
      <InvoiceItemLinkMatchModal
        row={row}
        onClose={onClose}
        onSubmit={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
    expect(onClose).toHaveBeenCalled();
  });
});
