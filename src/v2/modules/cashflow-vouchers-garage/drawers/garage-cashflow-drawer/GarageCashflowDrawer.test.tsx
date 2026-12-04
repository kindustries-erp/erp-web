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
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));

import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode } from "./GarageCashflowDrawer.type";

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

const renderDrawer = (mode: GarageCashflowDrawerMode, recordId?: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId }}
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
      screen.getByTestId("garage-cashflow-case-picker"),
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
    api.create.mockResolvedValue({ ...row, voucherCode: "PT-010" });
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "300000" },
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

  it("không trùng thì lưu ngay", async () => {
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue({ ...row, voucherCode: "PT-011" });
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "120000" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(screen.queryByTestId("cashflow-duplicate")).not.toBeInTheDocument();
  });
});
