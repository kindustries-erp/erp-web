import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { GarageCashflowPrintTemplate } from "./GarageCashflowPrintTemplate";
import { GARAGE_CASHFLOW_PRINT_DEFAULT_LOGO } from "./GarageCashflowPrintTemplate.data";
import type { GarageCashflowPrintData } from "./GarageCashflowPrintTemplate.type";

const receiptData: GarageCashflowPrintData = {
  variant: "RECEIPT",
  voucherCode: "PT-GARA-001",
  transDate: "2026-08-26",
  partyName: "LỤC NGỌC HẢI",
  partyAddress: "",
  reason: "Thanh toán tiền mua xe - Biển số: 67A-228.92",
  amount: 600000000,
  amountInWords: "Sáu trăm triệu đồng",
  note: "",
};

describe("GarageCashflowPrintTemplate", () => {
  it("renders nothing when data is null", () => {
    const { container } = render(<GarageCashflowPrintTemplate data={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders PHIẾU THU content for a receipt voucher", () => {
    render(<GarageCashflowPrintTemplate data={receiptData} />);

    expect(screen.getByText("PHIẾU THU")).toBeInTheDocument();
    expect(screen.getByText(/Họ và tên người nộp tiền:/)).toBeInTheDocument();
    expect(screen.getByText(/LỤC NGỌC HẢI/)).toBeInTheDocument();
    expect(screen.getByText("600.000.000")).toBeInTheDocument();
    expect(screen.getByText(/Sáu trăm triệu đồng/)).toBeInTheDocument();
    expect(screen.getByText(/Số: PT-GARA-001/)).toBeInTheDocument();
  });

  it("renders PHIẾU CHI content for a payment voucher", () => {
    render(
      <GarageCashflowPrintTemplate
        data={{
          ...receiptData,
          variant: "PAYMENT",
          voucherCode: "PC-GARA-002",
        }}
      />,
    );

    expect(screen.getByText("PHIẾU CHI")).toBeInTheDocument();
    expect(screen.getByText(/Họ và tên người nhận tiền:/)).toBeInTheDocument();
    expect(screen.getByText("Người nhận tiền")).toBeInTheDocument();
  });

  it("renders company logo when companyProfile has a logo", () => {
    const { container } = render(
      <GarageCashflowPrintTemplate
        data={receiptData}
        companyProfile={
          {
            logo: "https://cdn.test/logo.png",
            companyName: "CÔNG TY ABC",
            address: "Hà Nội",
          } as any
        }
      />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://cdn.test/logo.png",
    );
  });

  it("ưu tiên logo chứng từ và ghép địa chỉ API vào đường dẫn file", () => {
    const { container } = render(
      <GarageCashflowPrintTemplate
        data={receiptData}
        companyProfile={
          {
            logo: "/api/v1/files/web",
            documentLogo: "/api/v1/files/doc",
            companyName: "CÔNG TY ABC",
          } as any
        }
      />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      `${V2_API_BASE_URL.replace(/\/$/, "")}/api/v1/files/doc`,
    );
  });

  it("falls back to the default logo when companyProfile has no logo", () => {
    const { container } = render(
      <GarageCashflowPrintTemplate data={receiptData} />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      GARAGE_CASHFLOW_PRINT_DEFAULT_LOGO,
    );
  });

  it("renders QR code and bank hint when qrCodeDataUrl is provided", () => {
    render(
      <GarageCashflowPrintTemplate
        data={{
          ...receiptData,
          qrCodeDataUrl: "data:image/png;base64,mockqrdata",
          qrBankHint: "BIDV - 123456789 - CTY LI OUNI",
        }}
      />,
    );

    const qrImg = screen.getByAltText("VietQR");
    expect(qrImg).toBeInTheDocument();
    expect(qrImg).toHaveAttribute("src", "data:image/png;base64,mockqrdata");
    expect(
      screen.getByText("BIDV - 123456789 - CTY LI OUNI"),
    ).toBeInTheDocument();
  });

  it("renders TransferQrPaymentCard in compact mode without header when qrTarget is provided", () => {
    render(
      <GarageCashflowPrintTemplate
        data={{
          ...receiptData,
          qrCodeDataUrl: "data:image/png;base64,mockqrdata",
          qrTarget: {
            bin: "970416",
            bankCode: "ACB",
            accountNumber: "878984375",
            accountName: "XE KHACH ANH TU",
            logoUrl: "",
          },
          qrContent: "MIG-20260604",
        }}
      />,
    );

    expect(screen.getByAltText("Napas 247")).toBeInTheDocument();
    expect(screen.getByText("878984375")).toBeInTheDocument();
    expect(screen.getByText("MIG-20260604")).toBeInTheDocument();
    expect(screen.queryByAltText("Bank Logo")).not.toBeInTheDocument();
    expect(screen.queryByText(/THẺ NHẬN TIỀN/i)).not.toBeInTheDocument();
  });

  it("không còn dòng Quyển số dưới tiêu đề", () => {
    render(<GarageCashflowPrintTemplate data={receiptData} />);

    expect(screen.queryByText(/Quyển số/)).not.toBeInTheDocument();
    expect(screen.getByText(/Số: PT-GARA-001/)).toBeInTheDocument();
  });

  it("canh giữa thẻ QR trong wrapper justify-center và chừa khoảng ký (pb-32) khi có QR", () => {
    const { container } = render(
      <GarageCashflowPrintTemplate
        data={{
          ...receiptData,
          qrCodeDataUrl: "data:image/png;base64,mockqrdata",
          qrTarget: {
            bin: "970416",
            bankCode: "ACB",
            accountNumber: "878984375",
            accountName: "XE KHACH ANH TU",
            logoUrl: "",
          },
          qrContent: "MIG-20260604",
        }}
      />,
    );

    const qrImg = screen.getByAltText("Napas 247");
    const centered = qrImg.closest(".justify-center");
    expect(centered).not.toBeNull();
    expect(centered?.className).toContain("flex");

    const signRow = container.querySelector(".pb-32");
    expect(signRow).not.toBeNull();
    expect(container.querySelector(".pb-14")).toBeNull();
  });

  it("does not render QR code when qrCodeDataUrl is not provided", () => {
    render(<GarageCashflowPrintTemplate data={receiptData} />);

    expect(screen.queryByAltText("VietQR")).not.toBeInTheDocument();
  });
});
