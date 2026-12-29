import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  receiptCandidateFixture as candidate,
  receiptInvoiceTargetFixture as target,
} from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceMatchModal } from "./ReceiptInvoiceMatchModal";

const submitButton = () => screen.getByRole("button", { name: "Khớp" });
const tick = (no: string) =>
  fireEvent.click(screen.getByRole("checkbox", { name: `Chọn ${no}` }));

describe("ReceiptInvoiceMatchModal", () => {
  it("tích hai dòng thì chia số lượng, gửi đúng từng cặp", () => {
    const onSubmit = vi.fn();
    render(
      <ReceiptInvoiceMatchModal
        target={target}
        data={{
          openQty: 10,
          openOrders: [],
          items: [
            candidate({ openQty: 6 }),
            candidate({ linkId: "k2", documentNo: "0002", matchedQty: 1 }),
          ],
        }}
        onSubmit={onSubmit}
        onRemove={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(submitButton()).toBeDisabled();
    tick("0001");
    tick("0002");
    fireEvent.click(submitButton());
    expect(onSubmit).toHaveBeenCalledWith([
      { linkId: "k1", receiptLineId: "l1", qty: 6 },
      { linkId: "k2", receiptLineId: "l1", qty: 5 },
    ]);
  });

  it("nhập quá số còn khớp được thì báo và khóa nút", () => {
    render(
      <ReceiptInvoiceMatchModal
        target={target}
        data={{
          openQty: 10,
          openOrders: [],
          items: [candidate({ openQty: 6 })],
        }}
        onSubmit={vi.fn()}
        onRemove={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    tick("0001");
    const input = screen.getByLabelText("Số khớp 0001");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "8" } });
    fireEvent.blur(input);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(submitButton()).toBeDisabled();
  });

  it("dòng hóa đơn: hiện phiếu đã khớp để gỡ và đơn mua còn chờ hàng để lập phiếu", () => {
    const onRemove = vi.fn();
    const onReceiveOrder = vi.fn();
    render(
      <ReceiptInvoiceMatchModal
        target={target}
        data={{
          openQty: 4,
          items: [],
          openOrders: [
            {
              orderId: "o1",
              orderNo: "PO-1",
              orderDate: "2026-12-20",
              remainingQty: 4,
            },
          ],
        }}
        matched={[
          { id: "m1", qty: 6, receiptNo: "PNK-1", receiptDate: "2026-12-21" },
        ]}
        onSubmit={vi.fn()}
        onRemove={onRemove}
        onReceiveOrder={onReceiveOrder}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Gỡ PNK-1" }));
    expect(onRemove).toHaveBeenCalledWith("m1");
    fireEvent.click(screen.getByRole("button", { name: "Lập phiếu nhập" }));
    expect(onReceiveOrder).toHaveBeenCalledWith("o1");
  });

  it("dòng chưa đủ điều kiện khớp thì nói rõ lý do", () => {
    render(
      <ReceiptInvoiceMatchModal
        target={target}
        data={{ openQty: null, items: [], openOrders: [] }}
        onSubmit={vi.fn()}
        onRemove={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText(/Dòng này chưa khớp được/)).toBeTruthy();
  });
});
