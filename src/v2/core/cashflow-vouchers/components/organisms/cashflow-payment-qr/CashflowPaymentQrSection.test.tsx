import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../../cashflow-vouchers.locale";
import { exportCardImage } from "@/v2/core/transfer-qr-core";
import { CashflowPaymentQrSection } from "./CashflowPaymentQrSection";
import {
  CashflowQrDetails,
  type CashflowPaymentQrSectionProps,
} from "./CashflowPaymentQrSection.type";

vi.mock("@/v2/core/transfer-qr-core", async (orig) => ({
  ...(await orig<typeof import("@/v2/core/transfer-qr-core")>()),
  renderVietQrDataUrl: vi.fn(async () => "data:image/png;base64,QR"),
  exportCardImage: vi.fn(async () => true),
}));

const company = {
  id: "acc-1",
  label: "VCB - 0011",
  bankCode: "VCB",
  bin: "970436",
  accountNumber: "0011",
  accountName: "CONG TY",
  logoUrl: null,
};

const props = (
  over: Partial<CashflowPaymentQrSectionProps> = {},
): CashflowPaymentQrSectionProps => ({
  voucherType: "RECEIPT",
  amount: 150000,
  value: {},
  defaultContent: "PT-1 51A",
  companyAccounts: [company],
  companyInfo: { companyName: "Greenway" },
  banks: { options: [{ value: "970422", label: "MB" }] },
  ...over,
});

describe("CashflowPaymentQrSection", () => {
  it("phiếu thu mới: tự điền tài khoản công ty đầu tiên (đánh dấu auto), tên người nhận là tên công ty", async () => {
    const onChange = vi.fn();
    render(<CashflowPaymentQrSection {...props({ onChange, isNew: true })} />);
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(
        {
          qrCompanyAccountId: "acc-1",
          qrBankBin: "970436",
          qrBankCode: "VCB",
          qrAccountNumber: "0011",
          qrAccountName: "Greenway",
        },
        { auto: true },
      ),
    );
  });

  it("phiếu chi mới mang tài khoản công ty (vừa đổi loại): xóa thông tin ngân hàng", async () => {
    const onChange = vi.fn();
    render(
      <CashflowPaymentQrSection
        {...props({
          voucherType: "PAYMENT",
          isNew: true,
          onChange,
          value: { qrCompanyAccountId: "acc-1", qrAccountNumber: "0011" },
        })}
      />,
    );
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          qrCompanyAccountId: null,
          qrAccountNumber: null,
        }),
        { auto: true },
      ),
    );
  });

  it("phiếu chi: nhập số TK bỏ ký tự phân cách; số sai định dạng báo lỗi", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <CashflowPaymentQrSection
        {...props({ voucherType: "PAYMENT", onChange })}
      />,
    );
    fireEvent.change(screen.getByTestId("cashflow-qr-account-number"), {
      target: { value: "0123 456.7" },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ qrAccountNumber: "01234567" }),
      undefined,
    );
    rerender(
      <CashflowPaymentQrSection
        {...props({
          voucherType: "PAYMENT",
          onChange,
          value: { qrAccountNumber: "01@" },
        })}
      />,
    );
    expect(
      screen.getByText("Số tài khoản chỉ gồm 1-19 ký tự chữ hoặc số"),
    ).toBeInTheDocument();
  });

  it("phiếu chi: ô số TK, tên người nhận, nội dung CK cao 32px (h-8)", () => {
    render(<CashflowPaymentQrSection {...props({ voucherType: "PAYMENT" })} />);
    const inputs = [
      screen.getByTestId("cashflow-qr-account-number"),
      screen.getByPlaceholderText("Ví dụ: NGUYEN VAN A"),
      screen.getByTestId("cashflow-qr-content"),
    ];
    for (const el of inputs) expect(el.className).toMatch(/\bh-8\b/);
  });

  it("đã lưu: hiện QR và nút tải; chỉ xem thì khóa ô", async () => {
    render(
      <CashflowPaymentQrSection
        {...props({
          voucherType: "PAYMENT",
          value: {
            qrBankBin: "970422",
            qrBankCode: "MB",
            qrAccountNumber: "999",
            qrTransferContent: "Tra NCC",
          },
        })}
      />,
    );
    expect(
      await screen.findByTestId("cashflow-qr-download"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("cashflow-qr-account-number")).toBeDisabled();
    expect(screen.getByTestId("cashflow-qr-content")).toHaveValue("Tra NCC");
  });

  it("cột hẹp chỉ xem: thẻ chỉ có mã và logo, thông tin ghi thành dòng phía trên, ảnh tải về vẫn đủ", async () => {
    const view = props({
      voucherType: "PAYMENT",
      stacked: true,
      value: {
        qrBankBin: "970422",
        qrBankCode: "MB",
        qrAccountNumber: "999",
        qrAccountName: "NCC MAU",
        qrTransferContent: "Tra NCC",
      },
    });
    const { rerender } = render(<CashflowPaymentQrSection {...view} />);
    const card = await screen.findByTestId("transfer-qr-only");
    expect(card).not.toHaveTextContent("999");
    expect(card).not.toHaveTextContent("Tra NCC");
    fireEvent.error(within(card).getByAltText(/MB/));
    expect(card).toHaveTextContent("MB");
    const details = screen.getByTestId("cashflow-qr-details");
    expect(details).toHaveTextContent("MB");
    for (const text of ["999", "NCC MAU", "Tra NCC"]) {
      expect(details).toHaveTextContent(text);
      expect(screen.getByTestId("cashflow-qr-export-card")).toHaveTextContent(
        text,
      );
    }
    expect(screen.queryByRole("textbox")).toBeNull();
    rerender(
      <CashflowPaymentQrSection {...view} details={CashflowQrDetails.NONE} />,
    );
    expect(screen.queryByTestId("cashflow-qr-details")).toBeNull();
  });

  it("cột hẹp: nút tải nằm trong chân thẻ, không lọt vào ảnh, khóa trong lúc tạo ảnh", async () => {
    let finish: (saved: boolean) => void = () => {};
    vi.mocked(exportCardImage).mockImplementationOnce(
      () => new Promise((resolve) => (finish = resolve)),
    );
    render(<CashflowPaymentQrSection {...props({ stacked: true })} />);
    const card = await screen.findByTestId("transfer-qr-only");
    const button = within(card).getByRole("button", { name: "Tải ảnh QR" });
    const exported = screen.getByTestId("cashflow-qr-export-card");
    expect(exported.querySelector("[data-testid=cashflow-qr-download]")).toBe(
      null,
    );
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Đang tạo ảnh…");
    expect(
      exported.contains(
        vi.mocked(exportCardImage).mock.calls[0][0].cardElement,
      ),
    ).toBe(true);
    finish(true);
    await waitFor(() => expect(button).toBeEnabled());
  });

  it("chưa đủ ngân hàng + số TK: hiện hướng dẫn, không có nút tải", () => {
    render(<CashflowPaymentQrSection {...props({ voucherType: "PAYMENT" })} />);
    expect(
      screen.getByText("Nhập ngân hàng và số tài khoản để tạo mã QR"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("cashflow-qr-download")).toBeNull();
  });
});
