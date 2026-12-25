import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReceiptInvoiceApi } from "../../../domain/receiptInvoice";
import {
  createReceiptInvoiceApiFixture,
  receiptInvoiceKeysFixture as keys,
  receiptInvoiceOptionsFixture as options,
} from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceDocumentModal } from "./ReceiptInvoiceDocumentModal";

function show(over: Partial<ReceiptInvoiceApi> = {}) {
  const onSubmit = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <ReceiptInvoiceDocumentModal
        api={createReceiptInvoiceApiFixture(over)}
        keys={keys}
        receipt={{ id: "r1", label: "PNK-1" }}
        onSubmit={onSubmit}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );
  return { onSubmit };
}
const next = () => screen.getByRole("button", { name: "Xem từng món" });
const submit = () => screen.getByRole("button", { name: "Khớp" });
const review = async () => {
  await waitFor(() => expect(next()).toBeEnabled());
  fireEvent.click(next());
  await screen.findByText("PT-1 · Lọc dầu");
};
const setQty = (code: string, value: string) => {
  const input = screen.getByLabelText(`Số khớp ${code}`);
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};

describe("ReceiptInvoiceDocumentModal", () => {
  it("chọn sẵn hóa đơn phù hợp nhất, chọn hóa đơn khác thì mở đúng hóa đơn đó", async () => {
    const proposal = vi.fn(createReceiptInvoiceApiFixture().proposal);
    show({ proposal });
    const best = await screen.findByRole("radio", { name: /0001/ });
    expect(best).toBeChecked();
    expect(screen.getByText("Hợp 2/2 món")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: /0002/ }));
    fireEvent.click(next());
    await waitFor(() => expect(proposal).toHaveBeenCalledWith("r1", "i2"));
  });

  it("không có hóa đơn đề xuất thì phải tự chọn mới đi tiếp", async () => {
    show({
      invoicesOfReceipt: async () => ({
        ...options,
        items: options.items.map((row) => ({ ...row, recommended: false })),
      }),
    });
    const radio = await screen.findByRole("radio", { name: /0001/ });
    expect(next()).toBeDisabled();
    fireEvent.click(radio);
    expect(next()).toBeEnabled();
  });

  it("gửi các món đã xếp; chọn thêm dòng cho món còn trống thì báo lệch giá và tên sẽ nhớ", async () => {
    const { onSubmit } = show();
    await review();
    fireEvent.click(
      screen.getByRole("combobox", { name: "Dòng trên hóa đơn PT-2" }),
    );
    fireEvent.click(await screen.findByText("Bố thắng trước"));
    expect(screen.getByText("+4%")).toBeTruthy();
    expect(
      screen.getByText("Tên hàng mới sẽ được nhớ cho lần sau: 1"),
    ).toBeTruthy();
    fireEvent.click(submit());
    expect(onSubmit).toHaveBeenCalledWith("i1", [
      { receiptLineId: "l1", invoiceItemId: "x1", qty: 10 },
      { receiptLineId: "l2", invoiceItemId: "x2", qty: 10 },
    ]);
  });

  it("số khớp vượt phiếu thì báo và khóa nút; quay lại thì bỏ phần đã sửa", async () => {
    show();
    await review();
    setQty("PT-1", "12");
    expect(screen.getByRole("alert")).toHaveTextContent("vượt số chưa có");
    expect(submit()).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Quay lại" }));
    await review();
    expect(submit()).toBeEnabled();
  });

  it("tải lỗi thì báo, không hiện như là không có hóa đơn", async () => {
    show({ invoicesOfReceipt: () => Promise.reject(new Error("x")) });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không thể tải hóa đơn",
    );
  });
});
