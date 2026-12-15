import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createEmptyGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { createEmptyGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryInvoice } from "./GarageCaseEntryInvoice";

const box = () => screen.getByRole("checkbox", { name: "Xuất hóa đơn" });

describe("GarageCaseEntryInvoice", () => {
  it("xem: hiện Có/Không theo phiếu, không có ô tick", () => {
    render(
      <GarageCaseEntryInvoice
        record={caseDetail({ services: [caseLine({ taxRate: 8 })] })}
      />,
    );
    expect(screen.getByTestId("garage-case-entry-invoice")).toHaveTextContent(
      "Xuất hóa đơnCó",
    );
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("sửa: bấm thì đổi wantsInvoice trong nháp", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseEntryInvoice
        record={caseDetail()}
        quoteDraft={createEmptyGarageCaseQuoteDraft()}
        onQuoteChange={onChange}
      />,
    );
    expect(box()).not.toBeChecked();
    fireEvent.click(box());
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ wantsInvoice: true }),
    );
  });

  it("bật Xuất hóa đơn: hiện thông tin Khách hàng (CCCD, ĐC, SĐT) và Bảo hiểm (MST, ĐC, miễn thường/chế tài)", () => {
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
          insurerReceivableAmount: 660_000,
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
    expect(screen.getByLabelText("MST bảo hiểm")).toBeInTheDocument();
    expect(screen.getByLabelText("Địa chỉ bảo hiểm")).toBeInTheDocument();
    expect(screen.getAllByText("Miễn thường (KH chịu)").length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText("Giảm trừ / Chế tài")).toBeInTheDocument();
    expect(box()).toBeDisabled();
  });

  it("bật Xe bảo hiểm trong section gộp sẽ tự bật Xuất hóa đơn", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseEntryInvoice
        record={caseDetail()}
        quoteDraft={createEmptyGarageCaseQuoteDraft()}
        onQuoteChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("switch", { name: "Xe bảo hiểm" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        isInsuranceVehicle: true,
        wantsInvoice: true,
      }),
    );
  });

  it("dữ liệu cũ có Xe bảo hiểm đang bật (dù wantsInvoice=false) vẫn tự động bật Xuất hóa đơn", () => {
    render(
      <GarageCaseEntryInvoice
        record={caseDetail({
          quoteDetail: quoteDetail({
            isInsuranceVehicle: true,
            wantsInvoice: false,
          }),
        })}
      />,
    );
    expect(screen.getByTestId("garage-case-entry-invoice")).toHaveTextContent(
      "Xuất hóa đơnCó",
    );
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Khách hàng"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Thông tin xuất hóa đơn — Bảo hiểm"),
    ).toBeInTheDocument();
  });
});
