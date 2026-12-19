import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ create: vi.fn(), duplicateCheck: vi.fn() }));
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

import { debtOf, flowOf } from "../../test/flowOf";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode } from "./GarageCashflowDrawer.type";

const row = {
  id: "v1",
  voucherCode: "PT-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-11-30",
  amount: 300000,
};

const renderDrawer = (
  mode: GarageCashflowDrawerMode,
  recordId?: string,
  voucherType?: "RECEIPT" | "PAYMENT",
  expected?: boolean,
  onClose = vi.fn(),
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId, voucherType, expected }}
        onClose={onClose}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );

describe("GarageCashflowDrawer: tạo phiếu", () => {
  beforeEach(() => vi.clearAllMocks());

  it("không trùng thì lưu ngay", async () => {
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue(flowOf({ ...row, voucherCode: "PT-011" }));
    renderDrawer(GarageCashflowDrawerMode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "120000" },
    });
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Thu trước" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(screen.queryByTestId("cashflow-duplicate")).not.toBeInTheDocument();
  });

  it.each([
    ["công nợ đổi: hiện số dư, đóng hộp số dư mới đóng drawer", 40],
    ["công nợ không đổi: đóng drawer ngay", 0],
  ])("%s", async (_, adding) => {
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue(flowOf(row, [debtOf("1", adding)]));
    const onClose = vi.fn();
    renderDrawer(
      GarageCashflowDrawerMode.CREATE,
      undefined,
      undefined,
      undefined,
      onClose,
    );
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "120000" },
    });
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Thu trước" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    if (adding) {
      const box = await screen.findByTestId("garage-voucher-balances");
      expect(box).toHaveTextContent("PDV-1");
      expect(onClose).not.toHaveBeenCalled();
      const dialog = box.closest<HTMLElement>('[role="dialog"]')!;
      await userEvent.click(within(dialog).getByText("Đóng"));
    }
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    // Trang phiếu dịch vụ giữ drawer mount sau khi đóng: hộp số dư không được ở lại.
    await waitFor(() =>
      expect(screen.queryByTestId("garage-voucher-balances")).toBeNull(),
    );
  });

  it("mở từ menu Tạo phiếu chi: nháp là phiếu chi", () => {
    renderDrawer(GarageCashflowDrawerMode.CREATE, undefined, "PAYMENT");
    const checked = screen
      .getAllByRole("radio")
      .find((r) => r.getAttribute("aria-checked") === "true");
    expect(checked).toHaveAttribute("value", "PAYMENT");
  });

  it("mở từ menu Tạo phiếu dự chi: nháp là phiếu chi, bật sẵn phiếu dự", () => {
    renderDrawer(GarageCashflowDrawerMode.CREATE, undefined, "PAYMENT", true);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    const checked = screen
      .getAllByRole("radio")
      .find((r) => r.getAttribute("aria-checked") === "true");
    expect(checked).toHaveAttribute("value", "PAYMENT");
  });

  it("phiếu dự thu: lưu gửi status EXPECTED", async () => {
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue(flowOf({ ...row, status: "EXPECTED" }));
    renderDrawer(GarageCashflowDrawerMode.CREATE, undefined, "RECEIPT", true);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "90000" },
    });
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Dự thu" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() =>
      expect(api.create).toHaveBeenCalledWith(
        expect.objectContaining({ voucherType: "RECEIPT", status: "EXPECTED" }),
      ),
    );
  });
});
