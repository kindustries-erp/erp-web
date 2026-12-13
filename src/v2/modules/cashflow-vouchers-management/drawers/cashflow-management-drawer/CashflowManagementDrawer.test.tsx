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

const permission = vi.hoisted(() => ({ allowed: false }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.allowed,
}));
vi.mock("./CashflowManagementDrawer.netoff", () => ({
  CashflowDrawerNetoff: () => null,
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

  it("tách rõ cấn trừ và liên kết, mỗi mục có icon giải thích", async () => {
    permission.allowed = true;
    const link = (kind: "LINK" | "NET_OFF", id: string) => ({
      invoiceId: id,
      kind,
      invoiceNo: id,
      serialNo: null,
      invoiceDate: null,
      partnerName: null,
      totalAmount: 1,
      netOffAmount: null,
    });
    api.get.mockResolvedValue({
      ...record,
      linkedInvoices: [link("LINK", "1"), link("NET_OFF", "2")],
    });
    renderDrawer("v1");

    expect(
      await screen.findByText(/Cấn trừ công nợ hóa đơn|Invoice debt net-off/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
    // Số đếm của mục liên kết không gồm dòng cấn trừ.
    expect(screen.getByText("(1)")).toBeInTheDocument();
    for (const id of ["drawer", "netoff", "links"]) {
      expect(screen.getByTestId(`cashflow-hint-${id}`)).toHaveAccessibleName();
    }
  });
});
