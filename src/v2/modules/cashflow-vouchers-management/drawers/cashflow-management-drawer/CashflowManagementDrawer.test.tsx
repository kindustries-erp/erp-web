import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
vi.mock("../../api/cashflowNetoffApi", () => ({
  cashflowNetoffApi: {
    detail: vi.fn().mockResolvedValue({
      source: { amount: 250000, used: 100000, remaining: 150000 },
      items: [],
    }),
  },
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

    // Mặc định mở tab cấn trừ; mục liên kết nằm ở tab riêng.
    expect(
      await screen.findByText(/Cấn trừ công nợ hóa đơn|Invoice debt net-off/),
    ).toBeInTheDocument();
    for (const id of ["drawer", "netoff"]) {
      expect(screen.getByTestId(`cashflow-hint-${id}`)).toHaveAccessibleName();
    }
    await userEvent.click(
      screen.getByRole("tab", { name: /^(Liên kết|Links)$/ }),
    );
    expect(
      await screen.findByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
    // Số đếm của mục liên kết không gồm dòng cấn trừ.
    expect(screen.getByText("(1)")).toBeInTheDocument();
    expect(screen.getByTestId("cashflow-hint-links")).toHaveAccessibleName();
  });

  it("thanh bước có bốn bước; bấm bước Liên kết thì mở tab liên kết", async () => {
    permission.allowed = true;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");

    const nav = await screen.findByRole("navigation", {
      name: /Các bước xử lý giao dịch|Transaction steps/,
    });
    const step = (name: RegExp) => within(nav).getByRole("button", { name });
    expect(step(/Thông tin|Details/)).toBeInTheDocument();
    expect(step(/Đối tượng|Partner/)).toBeInTheDocument();
    expect(step(/Cấn trừ|Netoff/)).toBeInTheDocument();
    await userEvent.click(step(/Liên kết|Links/));
    expect(
      await screen.findByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
  });
});
