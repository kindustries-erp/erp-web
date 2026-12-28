import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  traceabilityGraph: vi.fn(() => new Promise(() => {})),
}));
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

vi.mock("@/v2/shared/files", async (original) => ({
  ...(await original<typeof import("@/v2/shared/files")>()),
  useV2OwnerFilesQuery: () => ({ data: { items: [{ id: "f1" }] } }),
}));
vi.mock("@/v2/shared/components", async (original) => ({
  ...(await original<typeof import("@/v2/shared/components")>()),
  V2AttachmentsPanel: () => <div>files-panel</div>,
}));
vi.mock("../../components/molecules/cashflow-management-payment-qr", () => ({
  CashflowManagementPaymentQr: () => <div>qr</div>,
}));

import type { CashflowDrawerTab } from "./cashflowDrawerTabs.rule";
import { CashflowManagementDrawer } from "./CashflowManagementDrawer";

const record = {
  id: "v1",
  sourceType: "BANK",
  voucherType: "PAYMENT",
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

const subTab = (name: RegExp) => screen.getByRole("tab", { name });
const links = /^(Liên kết|Links)/;

const renderDrawer = (
  recordId: string | null,
  initialTab?: CashflowDrawerTab,
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowManagementDrawer
        recordId={recordId}
        initialTab={initialTab}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("CashflowManagementDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it("hai tab chính, ba tab con; mở sẵn Cấn trừ, cột phải có số đã cấn và QR", async () => {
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

    await screen.findByText("Thanh toán tiền hàng");
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(
      screen.getByText(/Cấn trừ công nợ hóa đơn|Invoice debt net-off/),
    ).toBeInTheDocument();
    expect(screen.getByText("qr")).toBeInTheDocument();
    expect(await screen.findByTestId("cashflow-amounts")).toHaveTextContent(
      /100\.000.*150\.000/,
    );
    expect(api.traceabilityGraph).not.toHaveBeenCalled();

    await userEvent.click(subTab(links));
    expect(
      screen.getByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
    // Số đếm của mục liên kết không gồm dòng cấn trừ.
    expect(screen.getByText("(1)")).toBeInTheDocument();
    await waitFor(() =>
      expect(api.traceabilityGraph).toHaveBeenCalledWith("v1"),
    );
  });

  it("không xem được hóa đơn thì chỉ còn Liên kết và Đính kèm, không có Lịch sử", async () => {
    permission.allowed = false;
    api.get.mockResolvedValue(record);
    renderDrawer("v1", "history");

    await screen.findByText("Thanh toán tiền hàng");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(subTab(links)).toHaveAttribute("aria-selected", "true");
  });

  it.each([
    ["documents", links],
    ["attachments", /^(Đính kèm|Attachments)/],
    ["history", /^(Lịch sử|History)$/],
  ] as const)("khóa tab cũ %s mở đúng chỗ", async (key, name) => {
    permission.allowed = true;
    api.get.mockResolvedValue(record);
    renderDrawer("v1", key);
    expect(await screen.findByRole("tab", { name })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("sửa: dữ liệu gốc bị khóa; đổi tab giữ phần đang sửa; Đóng thì hỏi bỏ thay đổi", async () => {
    permission.allowed = true;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");
    const button = (name: RegExp) => screen.queryByRole("button", { name });
    const save = /^(Lưu|Save)$/;
    const box = (name: RegExp) => screen.findByRole("textbox", { name });
    const note = () => box(/^(Ghi chú|Notes)$/);

    await screen.findByText("Thanh toán tiền hàng");
    expect(button(save)).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: /chế độ chỉnh sửa|edit mode/i }),
    );
    expect(await box(/^(Số tiền|Amount)/)).toBeDisabled();
    expect(await box(/^(Diễn giải|Description)$/)).toBeDisabled();
    expect(await box(/^(Tên trên sao kê|Name on statement)$/)).toBeDisabled();
    expect(
      screen.getByRole("radio", { name: /^(Chi|Payment)$/ }),
    ).toBeDisabled();
    expect(
      screen.getByRole("navigation", {
        name: /Mục lục giao dịch|Transaction sections/,
      }),
    ).toBeInTheDocument();

    await userEvent.type(await note(), " thêm");
    expect(button(save)).toBeEnabled();
    await userEvent.click(
      screen.getByRole("tab", { name: /^(Lịch sử|History)$/ }),
    );
    expect(button(save)).toBeNull();
    await userEvent.click(
      screen.getByRole("tab", { name: /^(Chi tiết sao kê|Bank statement)/ }),
    );
    expect(await note()).toHaveValue("ghi chú cũ thêm");

    // Nút ở chân drawer, đứng sau nút đóng trên header.
    await userEvent.click(
      screen.getAllByRole("button", { name: /^(Đóng|Close)$/ }).slice(-1)[0],
    );
    await userEvent.click(
      await screen.findByRole("button", {
        name: /^(Bỏ thay đổi|Discard changes|Discard)$/,
      }),
    );
    expect(
      screen.queryByRole("textbox", { name: /^(Ghi chú|Notes)$/ }),
    ).toBeNull();
    expect(button(save)).toBeNull();
  });
});
