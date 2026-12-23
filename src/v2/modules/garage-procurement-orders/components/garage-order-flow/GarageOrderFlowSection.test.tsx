import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ProcurementOrderDetail } from "@/v2/core/procurement";
import { garageOrderFlowApi } from "../../api/garageOrderFlowApi";
import { GarageOrderFlowSection } from "./GarageOrderFlowSection";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
vi.mock("../../api/garageOrderFlowApi", async (original) => ({
  ...(await original<typeof import("../../api/garageOrderFlowApi")>()),
  garageOrderFlowApi: {
    payments: vi.fn(),
    postings: vi.fn(),
    accept: vi.fn(),
    createPayment: vi.fn(),
  },
}));

const api = vi.mocked(garageOrderFlowApi);
const order = (lineType: "GOODS" | "EXPENSE", qtyFulfilled = 0) =>
  ({
    id: "o1",
    lines: [{ id: "l1", lineType, qtyOrdered: 4, qtyFulfilled }],
  }) as unknown as ProcurementOrderDetail;

const renderSection = (value: ProcurementOrderDetail) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageOrderFlowSection order={value} />
    </QueryClientProvider>,
  );

describe("GarageOrderFlowSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.payments.mockResolvedValue({
      orderId: "o1",
      totalAmount: 1000000,
      paidAmount: 400000,
      committedAmount: 400000,
      remainingAmount: 600000,
      vouchers: [],
    });
    api.postings.mockResolvedValue([
      {
        step: "ACCEPTANCE",
        documentId: "a1",
        documentNo: "GDMH-1",
        documentDate: "2026-12-23",
        amount: 1000000,
        entry: {
          id: "e1",
          entryNo: "BT-01",
          status: "PENDING",
          totalAmount: 1000000,
        },
      },
      {
        step: "PAYMENT",
        documentId: "v1",
        documentNo: "PC-01",
        documentDate: "2026-12-23",
        amount: 400000,
        entry: null,
      },
    ]);
    api.accept.mockResolvedValue(undefined);
  });

  it("hiện số còn phải trả và bút toán theo từng bước", async () => {
    renderSection(order("EXPENSE"));
    expect(await screen.findByText("600.000")).toBeInTheDocument();
    expect(await screen.findByText("BT-01")).toBeInTheDocument();
    expect(screen.getByText("Chờ duyệt")).toBeInTheDocument();
    // Đề nghị, đơn mua và phiếu chi chưa có bút toán
    expect(screen.getAllByText("Chưa phát sinh bút toán")).toHaveLength(2);
  });

  it("xác nhận đã nhận gửi số lượng còn lại của dòng dùng ngay", async () => {
    renderSection(order("EXPENSE", 1));
    fireEvent.click(
      await screen.findByRole("button", { name: "Xác nhận đã nhận" }),
    );
    const buttons = await screen.findAllByRole("button", {
      name: /Xác nhận/,
    });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() =>
      expect(api.accept).toHaveBeenCalledWith("o1", [
        { orderLineId: "l1", qty: 3 },
      ]),
    );
  });

  it("đơn chỉ có hàng nhập kho thì khóa nút xác nhận đã nhận", async () => {
    renderSection(order("GOODS"));
    await screen.findByText("600.000");
    expect(
      screen.getByRole("button", { name: "Xác nhận đã nhận" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Lập phiếu chi" })).toBeEnabled();
  });
});
