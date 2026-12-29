import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2ErpResource } from "@/v2/shared/types";
import type { GoodsReceiptFormLine } from "../../../domain/goodsReceiptLine";
import {
  createReceiptInvoiceApiFixture,
  receiptInvoiceKeysFixture as keys,
} from "../../../receiptInvoice.fixture";
import { GoodsReceiptInvoices } from "./GoodsReceiptInvoices";

const permission = vi.hoisted(() => ({ canUpdate: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.canUpdate,
}));

const line = (over: Partial<GoodsReceiptFormLine>): GoodsReceiptFormLine => ({
  id: "l1",
  itemCode: "PT-1",
  itemName: "Lọc dầu",
  unit: "Cái",
  qtyReceived: "10",
  unitCost: "50000",
  amount: "500000",
  notes: "",
  ...over,
});
const lines = [
  line({
    invoiceStatus: "PENDING",
    matchedQty: 6,
    matchedInvoices: [
      {
        id: "m1",
        invoiceId: "i1",
        invoiceNo: "0001",
        invoiceDate: "2026-12-25",
        sellerName: "Công ty A",
        qty: 6,
        matchedBy: "AUTO",
      },
    ],
  }),
  line({
    id: "l2",
    itemCode: "PT-2",
    invoiceStatus: "NO_INVOICE",
    noInvoiceQty: 10,
  }),
  line({
    id: "l3",
    itemCode: "PT-3",
    invoiceStatus: "NO_INVOICE",
    noInvoiceQty: 0,
  }),
];

function show() {
  const api = createReceiptInvoiceApiFixture({
    matchInvoice: vi.fn().mockResolvedValue(undefined),
    removeInvoice: vi.fn().mockResolvedValue(undefined),
    confirmNoInvoice: vi.fn().mockResolvedValue(undefined),
    revertNoInvoice: vi.fn().mockResolvedValue(undefined),
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <GoodsReceiptInvoices
        keys={keys}
        matching={{
          api,
          permissionCollection: V2ErpResource.GARAGE_INVOICE_STOCK,
          relatedKeys: [["invoice-stock"]],
        }}
        receipt={{ id: "r1", label: "PNK-1" }}
        lines={lines}
      />
    </QueryClientProvider>,
  );
  return { api, invalidate };
}
/** Nút xác nhận trong hộp thoại đang mở */
const confirmWith = (name: string) => {
  const buttons = screen.getAllByRole("button", { name });
  fireEvent.click(buttons[buttons.length - 1]);
};

describe("GoodsReceiptInvoices", () => {
  beforeEach(() => {
    permission.canUpdate = true;
  });

  it("gộp theo hóa đơn, bên dưới là món còn thiếu kèm phần đã có", () => {
    show();
    expect(screen.getByText("đã có 6/10")).toBeTruthy();
    expect(
      screen.getByText(
        "Hóa đơn 0001 · 25/12/2026 · Công ty A · 1/3 món · 300.000 · tự khớp",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Lọc dầu (6 Cái)")).toBeTruthy();
    // Dòng khai không có hóa đơn từ phiếu cũ không có gì để bỏ chốt
    expect(screen.getByLabelText("Chờ lại hóa đơn PT-2")).toBeTruthy();
    expect(screen.queryByLabelText("Chờ lại hóa đơn PT-3")).toBeNull();
  });

  it("chốt: hỏi xác nhận rồi mới gửi, chỉ gồm dòng đang chờ; làm mới cả sổ liên quan", async () => {
    const { api, invalidate } = show();
    fireEvent.click(
      screen.getByRole("button", { name: "Chốt không có hóa đơn" }),
    );
    expect(api.confirmNoInvoice).not.toHaveBeenCalled();
    confirmWith("Chốt không có hóa đơn");
    await waitFor(() =>
      expect(api.confirmNoInvoice).toHaveBeenCalledWith(["l1"]),
    );
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ["invoice-stock"] }),
    );
  });

  it("gỡ hóa đơn và chờ lại hóa đơn đều hỏi xác nhận", async () => {
    const { api } = show();
    fireEvent.click(screen.getByLabelText("Gỡ 0001"));
    expect(api.removeInvoice).not.toHaveBeenCalled();
    confirmWith("Gỡ");
    await waitFor(() =>
      expect(api.removeInvoice).toHaveBeenCalledWith("r1", "i1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByLabelText("Chờ lại hóa đơn PT-2"));
    confirmWith("Chờ lại hóa đơn");
    await waitFor(() =>
      expect(api.revertNoInvoice).toHaveBeenCalledWith(["l2"]),
    );
  });

  it("một nút chọn hóa đơn cho cả phiếu: chọn, xem lại, khớp", async () => {
    const { api } = show();
    fireEvent.click(screen.getByRole("button", { name: "Chọn hóa đơn" }));
    await screen.findByText("Phù hợp nhất");
    fireEvent.click(screen.getByRole("button", { name: "Xem từng món" }));
    await screen.findByText("PT-1 · Lọc dầu");
    fireEvent.click(screen.getByRole("button", { name: "Khớp" }));
    await waitFor(() =>
      expect(api.matchInvoice).toHaveBeenCalledWith("r1", "i1", [
        { receiptLineId: "l1", invoiceItemId: "x1", qty: 10 },
      ]),
    );
  });

  it("không có quyền thì chỉ xem", () => {
    permission.canUpdate = false;
    show();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
