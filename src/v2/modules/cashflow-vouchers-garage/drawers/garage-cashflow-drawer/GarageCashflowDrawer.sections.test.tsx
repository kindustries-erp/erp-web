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

import { flowOf } from "../../test/flowOf";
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
const navChip = (name: RegExp) =>
  within(screen.getByRole("navigation", { name: "Mục lục phiếu" })).getByRole(
    "button",
    { name },
  );

describe("GarageCashflowDrawer: một form có mục lục, QR là một nhóm", () => {
  const scrollIntoView = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = scrollIntoView;
    api.get.mockResolvedValue(payment);
    api.allocations.mockResolvedValue([]);
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.update.mockResolvedValue(flowOf(payment));
  });

  it("sửa: không có tab; mục lục đủ nhóm; sửa số TK trong cùng form và lưu gửi đủ qr*", async () => {
    renderDrawer(Mode.EDIT, "v1");
    const input = await screen.findByTestId("cashflow-qr-account-number");
    expect(screen.queryByRole("tab")).toBeNull();
    const nav = screen.getByRole("navigation", { name: "Mục lục phiếu" });
    // Tên đầy đủ ở data-label (tooltip, trình đọc màn hình); trên thanh hiện nhãn ngắn.
    const full = Array.from(
      nav.querySelectorAll<HTMLElement>("[data-section-nav-item]"),
    ).map((b) => b.dataset.label);
    expect(full).toEqual([
      "Thông tin phiếu",
      "Xe và phiếu dịch vụ",
      "Đính kèm",
      "Ghi chú",
      "Đối tượng & chuyển khoản",
    ]);
    const activeLabels = Array.from(
      nav.querySelectorAll("[data-section-nav-label]"),
    ).map((b) => b.textContent?.trim());
    expect(activeLabels).toEqual(["Thông tin phiếu"]);
    expect(nav.querySelectorAll("[data-section-nav-icon]")).toHaveLength(5);
    await waitFor(() => expect(input).toHaveValue("111"));
    fireEvent.change(input, { target: { value: "999 888" } });
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1]).toMatchObject({
      qrAccountNumber: "999888",
      qrBankBin: "970422",
    });
  });

  it("chỉ sửa QR rồi đóng thì vẫn hỏi xác nhận", async () => {
    const onClose = renderDrawer(Mode.EDIT, "v1");
    const input = await screen.findByTestId("cashflow-qr-account-number");
    await waitFor(() => expect(input).toHaveValue("111"));
    fireEvent.change(input, { target: { value: "222" } });
    const footerClose = screen
      .getAllByRole("button", { name: "Đóng" })
      .find((b) => b.textContent?.trim() === "Đóng")!;
    await userEvent.click(footerClose);
    expect(await screen.findByText("Tiếp tục chỉnh sửa")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("tạo phiếu thu: nội dung có sẵn nên thiếu số tiền là chưa đủ; nhập số tiền thì đã có", async () => {
    renderDrawer(Mode.CREATE);
    const status = (name: RegExp) => navChip(name).getAttribute("data-status");
    expect(status(/Thông tin phiếu/)).toBe("partial");
    expect(navChip(/Thông tin phiếu/)).toHaveAccessibleName(
      /chưa đủ: thiếu số tiền/,
    );
    expect(status(/Đính kèm/)).toBe("empty");
    expect(status(/Ghi chú/)).toBe("empty");
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "5000" },
    });
    await waitFor(() => expect(status(/Thông tin phiếu/)).toBe("complete"));
  });

  it("tạo: lưu thiếu số tiền thì cuộn tới Thông tin phiếu, mục báo lỗi", async () => {
    renderDrawer(Mode.CREATE);
    await userEvent.click(navChip(/Đối tượng & chuyển khoản/));
    scrollIntoView.mockClear();
    await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    const scrolledTo = () =>
      scrollIntoView.mock.contexts.map((el) =>
        (el as HTMLElement).getAttribute("data-section-key"),
      );
    await waitFor(() => expect(scrolledTo()).toContain("info"));
    expect(navChip(/Thông tin phiếu/)).toHaveAttribute("data-status", "error");
    expect(navChip(/Đối tượng & chuyển khoản/)).not.toHaveAttribute(
      "data-status",
      "error",
    );
  });

  it("xem: ba tab con, không có mục lục; chuyển khoản ở cột phải", async () => {
    renderDrawer(Mode.VIEW, "v1");
    expect(await screen.findAllByRole("tab")).toHaveLength(3);
    expect(tab(/Phiếu DV & công nợ/)).toHaveAttribute("aria-selected", "true");
    expect(
      screen.queryByRole("navigation", { name: "Mục lục phiếu" }),
    ).toBeNull();
    expect(screen.getByText("Đối tượng & chuyển khoản")).toBeInTheDocument();
    expect(await screen.findByTestId("cashflow-qr-details")).toHaveTextContent(
      /111/,
    );
    await userEvent.click(tab(/Đính kèm/));
    expect(
      screen.getByTestId("cashflow-detail-attachments"),
    ).toBeInTheDocument();
  });
});
