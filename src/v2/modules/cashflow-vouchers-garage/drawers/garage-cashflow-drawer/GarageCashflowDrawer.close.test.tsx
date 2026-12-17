import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const accounts = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: accounts.fetch,
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));
vi.mock("@/v2/core/transfer-qr-core", async (orig) => ({
  ...(await orig<typeof import("@/v2/core/transfer-qr-core")>()),
  renderVietQrDataUrl: vi.fn(async () => "data:image/png;base64,QR"),
}));

import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode } from "./GarageCashflowDrawer.type";

const company = {
  id: "acc-1",
  label: "VCB - 0011",
  bankCode: "VCB",
  bin: "970436",
  accountNumber: "0011",
  accountName: "CONG TY",
  logoUrl: null,
};

const renderCreate = () => {
  const onClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode: GarageCashflowDrawerMode.CREATE }}
        onClose={onClose}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );
  return onClose;
};

const closeButtons = () => screen.getAllByRole("button", { name: "Đóng" });
/** Nút Đóng ở footer có chữ; nút X chỉ có aria-label. */
const clickFooterClose = () =>
  userEvent.click(
    closeButtons().find((b) => b.textContent?.trim() === "Đóng")!,
  );
const clickHeaderX = () =>
  userEvent.click(closeButtons().find((b) => !b.textContent?.trim())!);

const editAmount = () =>
  fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
    target: { value: "120000" },
  });

describe("GarageCashflowDrawer: xác nhận khi đóng", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accounts.fetch.mockResolvedValue([company]);
  });

  it("chưa sửa gì (phiếu thu đã tự điền tài khoản công ty): đóng ngay", async () => {
    const onClose = renderCreate();
    await waitFor(() => expect(accounts.fetch).toHaveBeenCalled());
    await screen.findAllByText(/0011/);
    await clickFooterClose();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Tiếp tục chỉnh sửa")).not.toBeInTheDocument();
  });

  it("đã sửa: hỏi xác nhận, Tiếp tục chỉnh sửa thì giữ drawer", async () => {
    const onClose = renderCreate();
    editAmount();
    await clickFooterClose();
    await userEvent.click(await screen.findByText("Tiếp tục chỉnh sửa"));
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByText("Tiếp tục chỉnh sửa")).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId("garage-cashflow-drawer")).toBeInTheDocument();
  });

  it("đã sửa: Đóng không lưu thì đóng drawer", async () => {
    const onClose = renderCreate();
    editAmount();
    await clickFooterClose();
    await userEvent.click(await screen.findByText("Đóng không lưu"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("đã sửa: nút X cũng hỏi xác nhận", async () => {
    const onClose = renderCreate();
    editAmount();
    await clickHeaderX();
    expect(await screen.findByText("Tiếp tục chỉnh sửa")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
