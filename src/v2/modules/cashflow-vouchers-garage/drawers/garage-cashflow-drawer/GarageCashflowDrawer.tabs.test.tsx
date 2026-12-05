import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  allocations: vi.fn(),
  update: vi.fn(),
  duplicateCheck: vi.fn(),
}));
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: vi.fn().mockResolvedValue([]),
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));

import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

const payment = {
  id: "v1",
  branchExternalId: null,
  voucherCode: "PC-001",
  voucherType: "PAYMENT",
  status: "PENDING",
  transDate: "2026-11-30",
  amount: 300000,
  caseId: null,
  licensePlate: "51A-1",
  paymentMethod: "Chuyển khoản",
  paymentContent: "Chi trả NCC",
  partnerName: "NCC A",
  payerType: null,
  note: null,
  source: "MANUAL",
  createdBy: null,
  isAutoExpected: false,
  createdAt: "2026-11-30T00:00:00Z",
  warnings: [],
  qrCompanyAccountId: null,
  qrBankBin: "970422",
  qrBankCode: "MB",
  qrAccountNumber: "111",
  qrAccountName: "NCC A",
  qrTransferContent: "Tra NCC",
};

const renderDrawer = (mode: Mode, recordId?: string) => {
  const onClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId }}
        onClose={onClose}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );
  return onClose;
};

const tab = (name: RegExp) => screen.getByRole("tab", { name });

describe("GarageCashflowDrawer: tab Chuyển khoản & QR", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(payment);
    api.allocations.mockResolvedValue([]);
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.update.mockResolvedValue(payment);
  });

  it("sửa: QR nằm ở tab riêng; đổi tab giữ số TK đã sửa và lưu gửi đủ qr*", async () => {
    renderDrawer(Mode.EDIT, "v1");
    // Drawer có thể mount lại thân khi đổi tab: luôn truy vấn lại phần tử.
    const pane = (key: string) =>
      screen.getByTestId(`garage-cashflow-tab-${key}`);
    await screen.findByTestId("garage-cashflow-tab-info");
    expect(pane("info")).toBeVisible();
    expect(pane("transfer")).not.toBeVisible();

    await userEvent.click(tab(/Chuyển khoản & QR/));
    expect(pane("transfer")).toBeVisible();
    const input = screen.getByTestId("cashflow-qr-account-number");
    await waitFor(() => expect(input).toHaveValue("111"));
    fireEvent.change(input, { target: { value: "999 888" } });

    await userEvent.click(tab(/Thông tin/));
    expect(pane("info")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1]).toMatchObject({
      qrAccountNumber: "999888",
      qrBankBin: "970422",
    });
  });

  it("chỉ sửa QR rồi đóng thì vẫn hỏi xác nhận", async () => {
    const onClose = renderDrawer(Mode.EDIT, "v1");
    await userEvent.click(
      await screen.findByRole("tab", { name: /Chuyển khoản/ }),
    );
    const input = screen.getByTestId("cashflow-qr-account-number");
    await waitFor(() => expect(input).toHaveValue("111"));
    fireEvent.change(input, { target: { value: "222" } });
    const footerClose = screen
      .getAllByRole("button", { name: "Đóng" })
      .find((b) => b.textContent?.trim() === "Đóng")!;
    await userEvent.click(footerClose);
    expect(await screen.findByText("Tiếp tục chỉnh sửa")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("tạo: lưu khi đang ở tab QR mà thiếu số tiền thì quay về tab Thông tin, tab có chấm lỗi", async () => {
    renderDrawer(Mode.CREATE);
    await userEvent.click(tab(/Chuyển khoản & QR/));
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(screen.getByTestId("garage-cashflow-tab-info")).toBeVisible();
    const infoTab = tab(/Thông tin/);
    expect(infoTab.querySelector(".bg-rose-500")).not.toBeNull();
    expect(tab(/Chuyển khoản & QR/).querySelector(".bg-rose-500")).toBeNull();
  });

  it("xem: 3 tab Chi tiết / Chuyển khoản & QR / Trừ công nợ", async () => {
    renderDrawer(Mode.VIEW, "v1");
    await screen.findByRole("tab", { name: /Chi tiết/ });
    expect(tab(/Trừ công nợ/)).toBeInTheDocument();
    await userEvent.click(tab(/Chuyển khoản & QR/));
    expect(await screen.findByText(/111/)).toBeInTheDocument();
  });
});
