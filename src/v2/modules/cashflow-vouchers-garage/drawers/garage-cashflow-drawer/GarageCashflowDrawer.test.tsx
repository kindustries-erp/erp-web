import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  allocations: vi.fn(),
  create: vi.fn(),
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

import { flowOf } from "../../test/flowOf";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode } from "./GarageCashflowDrawer.type";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";

const row = {
  id: "v1",
  branchExternalId: null,
  voucherCode: "PT-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-11-30",
  amount: 300000,
  caseId: "c1",
  licensePlate: "51A-1",
  paymentMethod: "Tiền mặt",
  paymentContent: "Thu tiền sửa xe",
  partnerName: "Khách A",
  payerType: "KH",
  note: null,
  source: "MANUAL",
  createdBy: null,
  isAutoExpected: false,
  createdAt: "2026-11-30T00:00:00Z",
  warnings: [],
};

const renderDrawer = (
  mode: GarageCashflowDrawerMode,
  recordId?: string,
  voucherType?: "RECEIPT" | "PAYMENT",
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId, voucherType }}
        onClose={vi.fn()}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );

describe("GarageCashflowDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("xem phiếu: Chi tiết hiện mã phiếu DV; tab Trừ công nợ hiện phân bổ", async () => {
    api.get.mockResolvedValue(row);
    api.allocations.mockResolvedValue([
      {
        id: "a1",
        debtId: "d1",
        caseId: "c1",
        caseCode: "PDV001",
        licensePlate: "51A-1",
        direction: "RECEIVABLE",
        partyCode: "KH1",
        partyName: "Khách A",
        amount: 300000,
        transDate: "2026-11-30",
        reversedAt: null,
        reversalOfId: null,
      },
    ]);
    renderDrawer(GarageCashflowDrawerMode.VIEW, "v1");
    expect(await screen.findByText("PDV001")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: /Trừ công nợ/ }));
    expect(
      await screen.findByTestId("cashflow-allocations"),
    ).toBeInTheDocument();
  });

  it("tạo phiếu: thiếu số tiền thì không gọi API", async () => {
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    expect(
      screen.getByTestId("garage-voucher-case-split-list"),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(api.create).not.toHaveBeenCalled();
  });

  it("có phiếu trùng thì hỏi trước; Vẫn lưu thì tạo phiếu", async () => {
    const dup = { ...row, id: "v9", voucherCode: "PT-009", caseCode: null };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: { items: [dup], total: 1 },
      sameCase: { items: [], total: 0 },
      samePlate: { items: [], total: 0 },
    });
    api.create.mockResolvedValue(flowOf({ ...row, voucherCode: "PT-010" }));
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "300000" },
    });
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Thu trước" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(await screen.findByTestId("cashflow-duplicate")).toBeInTheDocument();
    expect(api.create).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Vẫn lưu" }));
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.duplicateCheck).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 300000 }),
    );
  });

  it("sửa phiếu chi: nhóm Chuyển khoản & QR sửa số TK, body sửa gửi kèm field qr*", async () => {
    const payment = {
      ...row,
      voucherType: "PAYMENT",
      status: "PENDING",
      qrCompanyAccountId: null,
      qrBankBin: "970422",
      qrBankCode: "MB",
      qrAccountNumber: "111",
      qrAccountName: "NCC A",
      qrTransferContent: "Tra NCC",
    };
    api.get.mockResolvedValue(payment);
    api.allocations.mockResolvedValue([]);
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.update.mockResolvedValue(flowOf(payment));
    renderDrawer(GarageCashflowDrawerMode.EDIT, "v1");
    const input = await screen.findByTestId("cashflow-qr-account-number");
    await waitFor(() => expect(input).toHaveValue("111"));
    fireEvent.change(input, { target: { value: "2222 333" } });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1]).toMatchObject({
      qrBankBin: "970422",
      qrAccountNumber: "2222333",
      qrTransferContent: "Tra NCC",
    });
  });

  it("1. KH thanh toán chưa gắn phiếu DV và chưa ghi chú thì chặn lưu ngay trên UI", async () => {
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "2500000" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(api.create).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        /Nội dung này cần gắn phiếu dịch vụ\. Nếu chưa có \(thu trước, trả gộp\), hãy ghi lý do vào Ghi chú/,
      ),
    ).toBeInTheDocument();
  });

  it("API trả lỗi 400 thì hiện cả toast destructive lẫn banner lỗi đầu form", async () => {
    useV2ToastStore.setState({ toasts: [] });
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockRejectedValue({
      response: { data: { message: "Lỗi kiểm tra từ API" } },
    });
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "2500000" },
    });
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Thu trước" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Lỗi kiểm tra từ API",
    );
    expect(useV2ToastStore.getState().toasts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Lỗi kiểm tra từ API",
          variant: "destructive",
        }),
      ]),
    );
  });
});
