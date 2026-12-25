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

  it("bật Thay cho hàng khác thì đổi câu mô tả, không còn nói ghi nhớ tên", () => {
    render(
      <InvoiceItemLinkMatchModal
        row={row}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByText(/sẽ được ghi nhớ/)).toBeTruthy();
    fireEvent.click(screen.getByTestId("invoice-substitute-switch"));
    expect(screen.queryByText(/sẽ được ghi nhớ/)).toBeNull();
    expect(screen.getByText(/theo dõi riêng trong kho hóa đơn/)).toBeTruthy();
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
    expect(onSubmit).toHaveBeenCalledWith({ itemCode: "PT-001" });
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

  it("đánh dấu thay cho hàng khác thì gửi cờ thay thế và báo module tìm phiếu nhập", () => {
    const onSubmit = vi.fn();
    const onOffsetSearch = vi.fn();
    render(
      <InvoiceItemLinkMatchModal
        row={{ ...row, itemCode: "PT-009" }}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        onOffsetSearch={onOffsetSearch}
        offsetCandidates={[]}
      />,
    );
    fireEvent.click(screen.getByRole("switch"));
    expect(onOffsetSearch).toHaveBeenLastCalledWith("PT-009");
    fireEvent.click(screen.getByRole("button", { name: "Ghép" }));
    expect(onSubmit).toHaveBeenCalledWith({
      itemCode: "PT-009",
      substitute: true,
    });
  });

  it("dòng đang bù phiếu nhập thì gửi lại dòng phiếu nhập và số bù; bỏ cờ thì gửi substitute false", () => {
    const onSubmit = vi.fn();
    const offsetRow = {
      ...row,
      itemCode: "PT-009",
      isSubstitute: true,
      offsetReceiptLineId: "rl-1",
      offsetQty: 3,
    };
    render(
      <InvoiceItemLinkMatchModal
        row={offsetRow}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        onOffsetSearch={vi.fn()}
        offsetCandidates={[
          { id: "rl-1", receiptNo: "PNK-1", maxOffsetQty: 4 } as never,
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ghép" }));
    expect(onSubmit).toHaveBeenLastCalledWith({
      itemCode: "PT-009",
      substitute: true,
      offsetReceiptLineId: "rl-1",
      offsetQty: 3,
    });
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(screen.getByRole("button", { name: "Ghép" }));
    expect(onSubmit).toHaveBeenLastCalledWith({
      itemCode: "PT-009",
      substitute: false,
    });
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
