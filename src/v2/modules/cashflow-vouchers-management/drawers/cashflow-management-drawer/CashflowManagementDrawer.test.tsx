import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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

const netoffTab = /^(Cấn trừ & liên kết|Netoff & links)$/;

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

  it("bốn tab chính; cấn trừ và liên kết chung một tab, mỗi mục có icon giải thích", async () => {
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

    // Mặc định mở tab chi tiết.
    expect(await screen.findByText("Thanh toán tiền hàng")).toBeInTheDocument();
    expect(
      screen.getAllByRole("tab").map((tab) => tab.textContent),
    ).toHaveLength(4);
    await userEvent.click(screen.getByRole("tab", { name: netoffTab }));
    expect(
      await screen.findByText(/Cấn trừ công nợ hóa đơn|Invoice debt net-off/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
    // Số đếm của mục liên kết không gồm dòng cấn trừ.
    expect(screen.getByText("(1)")).toBeInTheDocument();
    for (const id of ["netoff", "links"]) {
      expect(screen.getByTestId(`cashflow-hint-${id}`)).toHaveAccessibleName();
    }
  });

  it("không xem được hóa đơn thì còn ba tab, tab cấn trừ tên Liên kết, không có lịch sử", async () => {
    permission.allowed = false;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");

    await screen.findByText("Thanh toán tiền hàng");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(
      screen.getByRole("tab", { name: /^(Liên kết|Links)$/ }),
    ).toBeInTheDocument();
  });

  it("chỉ tải sơ đồ khi mở tab chứng từ liên kết", async () => {
    permission.allowed = false;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");

    await screen.findByText("Thanh toán tiền hàng");
    expect(api.traceabilityGraph).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("tab", {
        name: /^(Chứng từ liên kết|Linked documents)$/,
      }),
    );
    await waitFor(() =>
      expect(api.traceabilityGraph).toHaveBeenCalledWith("v1"),
    );
  });

  it("thanh bước chỉ gồm bước của tab đang mở", async () => {
    permission.allowed = true;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");

    const steps = () =>
      within(
        screen.getByRole("navigation", {
          name: /Các bước xử lý giao dịch|Transaction steps/,
        }),
      ).getAllByRole("button", {
        name: /Thông tin|Details|Đối tượng|Partner|Cấn trừ|Netoff|Liên kết|Links/,
      });
    await screen.findByText("Thanh toán tiền hàng");
    expect(steps()).toHaveLength(2);
    expect(steps()[0]).toHaveAccessibleName(/Thông tin|Details/);
    await userEvent.click(screen.getByRole("tab", { name: netoffTab }));
    expect(steps()).toHaveLength(2);
    expect(steps()[0]).toHaveAccessibleName(/Cấn trừ|Netoff/);
    await userEvent.click(
      screen.getByRole("tab", { name: /^(Lịch sử|History)$/ }),
    );
    expect(
      screen.queryByRole("navigation", {
        name: /Các bước xử lý giao dịch|Transaction steps/,
      }),
    ).toBeNull();
  });

  it("Hủy / Lưu ở footer; đổi tab giữ nguyên phần đang sửa", async () => {
    permission.allowed = true;
    api.get.mockResolvedValue(record);
    renderDrawer("v1");
    const button = (name: RegExp) => screen.queryByRole("button", { name });
    const save = /^(Lưu|Save)$/;
    const note = () => screen.findByRole("textbox", { name: /Ghi chú|Note/ });

    await screen.findByText("Thanh toán tiền hàng");
    expect(button(save)).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: /chế độ chỉnh sửa|edit mode/i }),
    );
    await userEvent.type(await note(), " thêm");
    const body = screen.getByTestId("cashflow-management-drawer");
    expect(within(body).queryByRole("button", { name: save })).toBeNull();
    expect(button(save)).toBeEnabled();

    await userEvent.click(screen.getByRole("tab", { name: netoffTab }));
    expect(button(save)).toBeNull();
    await userEvent.click(
      screen.getByRole("tab", { name: /^(Chi tiết sao kê|Bank statement)/ }),
    );
    expect(await note()).toHaveValue("ghi chú cũ thêm");

    await userEvent.click(
      screen.getByRole("button", { name: /^(Hủy|Cancel)$/ }),
    );
    expect(
      await screen.findByText(/chưa được lưu|not been saved|unsaved/i),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", {
        name: /^(Bỏ thay đổi|Discard changes|Discard)$/,
      }),
    );
    expect(screen.queryByRole("textbox", { name: /Ghi chú|Note/ })).toBeNull();
    expect(button(save)).toBeNull();
  });
});
