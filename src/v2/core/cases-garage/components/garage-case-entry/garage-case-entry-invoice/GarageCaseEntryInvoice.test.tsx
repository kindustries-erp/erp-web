import { describe, expect, it, vi } from "vitest";
import {
  caseDetail,
  caseLine,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { fireEvent, render, screen } from "@testing-library/react";
import { createEmptyGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { createEmptyGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryInvoice } from "./GarageCaseEntryInvoice";

describe("GarageCaseEntryInvoice", () => {
  it("không bật Xuất hóa đơn và Xe bảo hiểm thì hiện hướng dẫn bật ở bảng trên", () => {
    render(<GarageCaseEntryInvoice record={caseDetail({ services: [] })} />);
    expect(screen.getByTestId("garage-case-entry-invoice")).toHaveTextContent(
      /Bật Xuất hóa đơn hoặc Xe bảo hiểm/,
    );
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("bật Xuất hóa đơn & Xe bảo hiểm: hiện thẻ thông tin Khách hàng (CCCD, ĐC, SĐT) và Bảo hiểm (MST, ĐC, miễn thường/chế tài)", () => {
    render(
      <GarageCaseEntryInvoice
        record={caseDetail()}
        preTaxAmount={1_000_000}
        linesWithTax={1_100_000}
        headerDraft={createEmptyGarageCaseHeaderDraft()}
        quoteDraft={{
          ...createEmptyGarageCaseQuoteDraft(),
          wantsInvoice: true,
          isInsuranceVehicle: true,
          deductibleAmount: 500_000,
          penaltyAmount: 100_000,
        }}
        onHeaderChange={vi.fn()}
        onQuoteChange={vi.fn()}
      />,
    );
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Khách hàng"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Bảo hiểm"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("CCCD")).toBeInTheDocument();
    expect(screen.getByLabelText("Mã số thuế")).toBeInTheDocument();
    expect(screen.getByLabelText("MST bảo hiểm")).toBeInTheDocument();
    expect(screen.getByLabelText("Địa chỉ bảo hiểm")).toBeInTheDocument();
    expect(screen.queryByText("Số điện thoại")).toBeNull();
    expect(screen.queryByText("Miễn thường (KH chịu)")).toBeNull();
    expect(screen.queryByText("Giảm trừ / Chế tài")).toBeNull();
    // Khớp số liệu tính từ preTax=1.000.000, linesWithTax=1.100.000 (10% VAT):
    // KH chịu 600.000 + 60.000 = 660.000; BH trả 400.000 + 40.000 = 440.000
    const container = screen.getByTestId("garage-case-entry-invoice");
    expect(container).toHaveTextContent("660.000");
    expect(container).toHaveTextContent("440.000");
  });

  it("dữ liệu cũ có Xe bảo hiểm đang bật (dù wantsInvoice=false) vẫn hiện đủ thẻ xuất hóa đơn", () => {
    render(
      <GarageCaseEntryInvoice
        record={caseDetail({
          services: [caseLine({ taxRate: 8 })],
          quoteDetail: quoteDetail({
            isInsuranceVehicle: true,
            wantsInvoice: false,
          }),
        })}
      />,
    );
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Khách hàng"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Bảo hiểm"),
    ).toBeInTheDocument();
  });

  it("thay đổi thông tin xuất hóa đơn khách hàng gọi onHeaderChange", () => {
    const onHeaderChange = vi.fn();
    render(
      <GarageCaseEntryInvoice
        record={caseDetail()}
        headerDraft={createEmptyGarageCaseHeaderDraft()}
        quoteDraft={{
          ...createEmptyGarageCaseQuoteDraft(),
          wantsInvoice: true,
        }}
        onHeaderChange={onHeaderChange}
        onQuoteChange={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("CCCD"), {
      target: { value: "079123456789" },
    });
    expect(onHeaderChange).toHaveBeenCalledWith(
      expect.objectContaining({ customerIdentityNumber: "079123456789" }),
    );
  });
});
