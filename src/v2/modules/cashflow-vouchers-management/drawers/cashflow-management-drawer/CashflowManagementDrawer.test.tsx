import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));
vi.mock("../../api/queries/useCashflowBranchOptionsQuery", () => ({
  useCashflowBranchOptionsQuery: () => ({
    data: [{ value: "b1", label: "HN — Hà Nội" }],
  }),
}));

import { CashflowManagementDrawer } from "./CashflowManagementDrawer";

const record = {
  id: "v1",
  voucherCode: "BK-1",
  referenceNumber: "FT123",
  transactedAt: "2026-11-30T03:00:00Z",
  signedAmount: -250000,
  balance: null,
  description: "Thanh toán tiền hàng",
  partnerName: "NCC A",
  branchIds: ["b1"],
  cashflowClassification: null,
  cashflowPurpose: null,
  note: "ghi chú cũ",
  linkedInvoices: [],
  linkedGarageVouchers: [],
};

const renderDrawer = (recordId: string | null) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowManagementDrawer recordId={recordId} onClose={vi.fn()} />
    </QueryClientProvider>,
  );

describe("CashflowManagementDrawer", () => {
  it("không có dòng đang mở thì không gọi API", () => {
    renderDrawer(null);
    expect(api.get).not.toHaveBeenCalled();
  });

  it("hiện thông tin giao dịch, số tiền chi và chi nhánh", async () => {
    api.get.mockResolvedValue(record);
    renderDrawer("v1");
    expect(await screen.findByText("Thanh toán tiền hàng")).toBeInTheDocument();
    expect(screen.getByText("HN — Hà Nội")).toBeInTheDocument();
    expect(screen.getByText("ghi chú cũ")).toBeInTheDocument();
    expect(screen.getByText(/−/)).toHaveTextContent("250.000");
    // Chế độ xem chỉ render thông tin, không có ô nhập.
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});
