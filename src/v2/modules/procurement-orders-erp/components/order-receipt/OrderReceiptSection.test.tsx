import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  orderReceiptApi,
  type OrderErpDetail,
} from "../../api/orderReceiptApi";
import { OrderReceiptSection } from "./OrderReceiptSection";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
vi.mock("../../api/orderReceiptApi", async (original) => ({
  ...(await original<typeof import("../../api/orderReceiptApi")>()),
  orderReceiptApi: {
    accept: vi.fn(),
    voidAcceptance: vi.fn(),
    setInvoice: vi.fn(),
    assets: vi.fn(),
  },
}));
const api = vi.mocked(orderReceiptApi);

const order = (extra: object = {}) =>
  ({
    id: "o1",
    status: "ISSUED",
    supplierInvoiceId: null,
    supplierInvoiceNo: null,
    lines: [
      { id: "l1", lineType: "ASSET", itemName: "Máy nén", qtyOrdered: 2 },
    ],
    acceptances: [],
    ...extra,
  }) as unknown as OrderErpDetail;

const show = (value: OrderErpDetail) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <OrderReceiptSection order={value} />
    </QueryClientProvider>,
  );

describe("OrderReceiptSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.assets.mockResolvedValue([]);
    api.accept.mockResolvedValue(undefined);
    api.voidAcceptance.mockResolvedValue(undefined);
  });

  it("xác nhận đã nhận: gửi đủ phần còn lại, chờ hóa đơn", async () => {
    show(order());
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận đã nhận" }));
    const buttons = await screen.findAllByRole("button", {
      name: "Xác nhận đã nhận",
    });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() =>
      expect(api.accept).toHaveBeenCalledWith("o1", {
        items: [{ orderLineId: "l1", qty: 2 }],
        invoiceStatus: "PENDING",
        receivedDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }),
    );
  });

  it("đã nhận đủ: hiện lần nhận, thẻ tài sản và hủy nhận cần lý do", async () => {
    api.assets.mockResolvedValue([
      {
        id: "t1",
        assetCode: "TSCD-0001",
        name: "Máy nén",
        status: "DRAFT",
        originalCost: 48000000,
      },
    ]);
    show(
      order({
        lines: [
          {
            id: "l1",
            lineType: "ASSET",
            itemName: "Máy nén",
            qtyOrdered: 1,
            qtyFulfilled: 1,
          },
        ],
        acceptances: [
          {
            id: "a1",
            orderLineId: "l1",
            qty: 1,
            amount: 48000000,
            invoiceStatus: "NONE",
            acceptedAt: "2027-01-04T17:00:00.000Z",
            isVoided: false,
          },
        ],
      }),
    );
    expect(await screen.findByText("TSCD-0001")).toBeInTheDocument();
    expect(screen.getByText("Không có hóa đơn")).toBeInTheDocument();
    // Mốc 0 giờ Việt Nam nằm ở ngày trước theo UTC
    expect(screen.getByText(/05\/01\/2027/)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Xác nhận đã nhận" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Hủy nhận" }));
    fireEvent.change(await screen.findByPlaceholderText("Nhập lý do"), {
      target: { value: "Nhận nhầm" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() =>
      expect(api.voidAcceptance).toHaveBeenCalledWith("o1", "a1", "Nhận nhầm"),
    );
  });
});
