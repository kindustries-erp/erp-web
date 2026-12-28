import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const payload = vi.hoisted(() => vi.fn());
vi.mock("@/v2/core/transfer-qr-core", async (original) => {
  const actual = await original<typeof import("@/v2/core/transfer-qr-core")>();
  return {
    ...actual,
    buildVietQrPayload: (
      input: Parameters<typeof actual.buildVietQrPayload>[0],
    ) => {
      payload(input);
      return actual.buildVietQrPayload(input);
    },
    renderVietQrDataUrl: async () => "data:image/png;base64,AA==",
  };
});
vi.mock("@/v2/modules/transfer-qr-bank-statements", () => ({
  useBanksCatalog: () => ({
    bankOptions: [{ value: "970436", label: "VCB - Vietcombank" }],
    findBank: (key?: string | null) =>
      key === "970436" || key === "VCB"
        ? { bin: "970436", code: "VCB" }
        : undefined,
  }),
}));
vi.mock("@/v2/modules/company-profile-management", () => ({
  useV2CompanyProfile: () => ({ data: { companyName: "Công ty mẫu" } }),
}));
vi.mock("../../../api/queries/useCashflowManagementQueries", () => ({
  useCashflowAccountRowsQuery: () => ({
    data: [
      {
        id: "a1",
        bankCode: "TCB",
        accountNumber: "1903",
        accountName: "CTY MAU",
      },
    ],
  }),
}));

import { CashflowManagementPaymentQr } from "./CashflowManagementPaymentQr";

const receiver = {
  bank: "NGOAI THUONG VN (VCB)",
  accountNumber: "0011001234",
  accountName: "NCC mẫu",
};
const setup = (
  props: Partial<React.ComponentProps<typeof CashflowManagementPaymentQr>> = {},
) =>
  render(
    <CashflowManagementPaymentQr
      direction="OUT"
      amount={5_000_000}
      description="Tra tien hang"
      bankAccountId="a1"
      correspondent={receiver}
      {...props}
    />,
  );

describe("CashflowManagementPaymentQr", () => {
  beforeEach(() => payload.mockClear());

  it("tiền ra: mã theo tài khoản đối ứng, số tiền và diễn giải; chỉ xem thì không có ô nhập", async () => {
    setup();
    expect(await screen.findByTestId("cashflow-qr-download")).toBeVisible();
    expect(payload).toHaveBeenLastCalledWith({
      bin: "970436",
      accountNumber: "0011001234",
      amount: 5_000_000,
      content: "Tra tien hang",
    });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("tiền vào: mã theo tài khoản công ty của dòng", async () => {
    setup({ direction: "IN" });
    await screen.findByTestId("cashflow-qr-download");
    expect(payload).toHaveBeenLastCalledWith(
      expect.objectContaining({ bin: "970407", accountNumber: "1903" }),
    );
  });

  it("thiếu số tài khoản hoặc không nhận ra ngân hàng thì ghi rõ", () => {
    const { rerender } = setup({
      correspondent: { ...receiver, accountNumber: null },
    });
    const gap = () => screen.getByTestId("cashflow-management-qr-gap");
    expect(gap()).toHaveTextContent("Chưa có số tài khoản nhận");
    rerender(
      <CashflowManagementPaymentQr
        direction="OUT"
        amount={1}
        description={null}
        bankAccountId="a1"
        correspondent={{ ...receiver, bank: "Ngân hàng lạ" }}
      />,
    );
    expect(gap()).toHaveTextContent("Không nhận ra ngân hàng");
    expect(payload).not.toHaveBeenCalled();
  });

  it("tạo tiền ra: nhập số tài khoản, bỏ dấu cách", () => {
    const onCorrespondentChange = vi.fn();
    setup({
      correspondent: { bank: null, accountNumber: "", accountName: null },
      onCorrespondentChange,
    });
    fireEvent.change(
      screen.getByRole("textbox", { name: "Số tài khoản nhận" }),
      { target: { value: "0011 001 234" } },
    );
    expect(onCorrespondentChange).toHaveBeenCalledWith({
      accountNumber: "0011001234",
    });
  });
});
