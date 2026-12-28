import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
const account = (id: string, accountNumber: string) => ({
  id,
  bin: "970407",
  bankCode: "TCB",
  accountNumber,
  accountName: "CONG TY",
  label: accountNumber,
});
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: vi.fn(async () => [
    account("acc-1", "111"),
    account("acc-2", "222"),
  ]),
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));

import { flowOf } from "../../test/flowOf";
import { statementSourceFixture } from "../../test/statementSource.fixture";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowStatementSource,
} from "./GarageCashflowDrawer.type";

const none = { items: [], total: 0 };
const create = vi.fn();
const onClose = vi.fn();
const NOTE = "Lý do, chứng từ kèm theo";

/** Sao kê 5.000.000, chia `split` cho phiếu dịch vụ còn nợ `balance`. */
const open = (
  split = 5_000_000,
  balance = 7_000_000,
  source: Partial<GarageCashflowStatementSource> = {},
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{
          mode: GarageCashflowDrawerMode.CREATE,
          voucherType: "RECEIPT",
          preset: {
            amount: 5_000_000,
            cases: [
              {
                option: {
                  id: "c1",
                  caseCode: "PDV-1",
                  licensePlate: "30A12345",
                  customerName: "Khách khác",
                  receivableBalance: balance,
                },
                amount: split,
              },
            ],
            statement: statementSourceFixture({
              caution: "weak",
              create,
              debt: { caseId: "c1", KH: balance, BH: 0 },
              ...source,
            }),
          },
        }}
        onClose={onClose}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );
const save = () =>
  userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));

describe("GarageCashflowDrawer: phiếu thu từ sao kê", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    create.mockResolvedValue(flowOf({ id: "v1", voucherCode: "PT-1" }));
  });

  it("điền theo sao kê, khóa số tiền và loại phiếu, ẩn phiếu dự kiến", () => {
    open();
    expect(screen.getByText("Tạo phiếu thu chi")).toBeInTheDocument();
    expect(
      screen.getByTestId("garage-cashflow-statement-notice"),
    ).toHaveTextContent(/BNK-0001.*KHACH MAU A/);
    expect(screen.getByText(/không cho thấy đây là tiền/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Nhập số tiền")).toBeDisabled();
    expect(screen.getByDisplayValue("Khách mẫu A")).toBeEnabled();
    screen.getAllByRole("radio").forEach((r) => expect(r).toBeDisabled());
    expect(screen.queryByTestId("garage-voucher-expected")).toBeNull();
  });

  it("lưu bằng lệnh kèm gắn sao kê, tài khoản nhận tiền đúng tài khoản trên sao kê", async () => {
    open();
    await screen.findAllByText(/222/);
    await save();
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0][0]).toMatchObject({
      amount: 5_000_000,
      transDate: "2026-12-20",
      paymentMethod: "Chuyển khoản",
      payerType: "KH",
      partnerName: "Khách mẫu A",
      paymentContent: "1. KH thanh toán",
      qrCompanyAccountId: "acc-2",
      caseSplits: [{ caseId: "c1", amount: 5_000_000 }],
    });
    expect(api.create).not.toHaveBeenCalled();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("còn tiền chưa chia: phải ghi chú, rồi xác nhận mới lưu", async () => {
    open(3_000_000, 3_000_000);
    await save();
    expect(await screen.findByText(/hãy ghi lý do/)).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
    fireEvent.change(screen.getByPlaceholderText(NOTE), {
      target: { value: "Trả trước" },
    });
    await save();
    await userEvent.click(await screen.findByText("Vẫn lưu phiếu"));
    await waitFor(() =>
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({ note: "Trả trước" }),
      ),
    );
  });

  it("chia quá số còn nợ: chặn, không gọi lưu", async () => {
    open(5_000_000, 4_000_000);
    await save();
    expect(
      await screen.findByText(/Số chia vượt số còn nợ/),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it("chia quá phần của bên trả dù chưa quá tổng nợ của phiếu: chặn", async () => {
    open(5_000_000, 9_000_000, {
      debt: { caseId: "c1", KH: 4_000_000, BH: 5_000_000 },
    });
    await save();
    expect(
      await screen.findByText(/Số chia vượt số còn nợ/),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it("tiền mặt: không tự gán tài khoản công ty", async () => {
    open(5_000_000, 7_000_000, { isCash: true, bankAccountId: null });
    await save();
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0][0].paymentMethod).toBe("Tiền mặt");
    expect(create.mock.calls[0][0].qrCompanyAccountId ?? null).toBeNull();
  });
});
