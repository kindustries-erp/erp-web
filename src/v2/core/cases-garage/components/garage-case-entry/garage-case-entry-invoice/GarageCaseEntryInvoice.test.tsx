import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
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
    expect(screen.getByText("Miễn thường (KH chịu)")).toBeInTheDocument();
    expect(screen.getByText("Giảm trừ / Chế tài")).toBeInTheDocument();
  });
});
