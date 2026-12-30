import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryInsurance } from "./GarageCaseEntryInsurance";

describe("GarageCaseEntryInsurance", () => {
  it("tắt Xe bảo hiểm thì ẩn các ô miễn thường/giảm trừ và bảng tính", () => {
    const record = caseDetail({
      origin: "NATIVE",
      quoteDetail: quoteDetail({ isInsuranceVehicle: false }),
    });
    render(
      <GarageCaseEntryInsurance
        record={record}
        preTaxAmount={10_000_000}
        linesWithTax={11_000_000}
      />,
    );
    expect(screen.getByText("Không")).toBeTruthy();
    expect(screen.queryByText(/Miễn thường/)).toBeNull();
  });

  it("bật Xe bảo hiểm thì hiện Miễn thường, Giảm trừ/Chế tài và bảng tính phân bổ đúng công thức", () => {
    const record = caseDetail({
      origin: "NATIVE",
      insurerReceivableAmount: 8_000_000,
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        wantsInvoice: true,
        deductibleAmount: 500_000,
        penaltyAmount: 200_000,
        discountRate: 5,
      }),
    });
    const draft = createGarageCaseQuoteDraft(record);
    const onChange = vi.fn();
    render(
      <GarageCaseEntryInsurance
        record={record}
        draft={draft}
        preTaxAmount={10_000_000}
        linesWithTax={11_000_000}
        onChange={onChange}
      />,
    );
    expect(screen.getByLabelText("Miễn thường (KH chịu)")).toBeTruthy();
    expect(screen.getByLabelText("Giảm trừ / Chế tài (KH chịu)")).toBeTruthy();
    // Sau CK 5% = 9.500.000; trừ 700.000 = 8.800.000; thuế 10% theo dòng:
    // tổng 10.450.000, BH trả 9.680.000 (tự tính), KH trả 770.000
    expect(screen.getByText("9.500.000 ₫")).toBeTruthy();
    expect(screen.getByText("8.800.000 ₫")).toBeTruthy();
    expect(screen.getByText("10.450.000 ₫")).toBeTruthy();
    expect(screen.getAllByText("9.680.000 ₫")).toHaveLength(2);
    expect(screen.getByText("770.000 ₫")).toBeTruthy();
    expect(screen.getByTestId("garage-case-insurer-auto")).toBeTruthy();
    const card = screen.getByTestId("garage-case-insurance-breakdown");
    expect(card.className).toContain("border-border-light");
    expect(card.className).toContain("bg-surface");
    expect(card.className).not.toContain("border-border/60");
    fireEvent.change(screen.getByLabelText("Miễn thường (KH chịu)"), {
      target: { value: "1000000" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ deductibleAmount: 1_000_000 }),
    );
  });

  it("tắt Tính thuế phần BH/khách trả thì gửi insuranceSplitWithTax=false", () => {
    const record = caseDetail({
      origin: "NATIVE",
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        wantsInvoice: true,
      }),
    });
    const onChange = vi.fn();
    render(
      <GarageCaseEntryInsurance
        record={record}
        draft={createGarageCaseQuoteDraft(record)}
        preTaxAmount={10_000_000}
        linesWithTax={11_000_000}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText("Tính thuế phần BH/khách trả"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ insuranceSplitWithTax: false }),
    );
  });

  it("phiếu KGara: không có công tắc thuế, bảng tính theo số KGara", () => {
    const record = caseDetail({
      origin: "KGARA_SYNC",
      services: [caseLineOf(24_920_000)],
      totalAmountWithTax: 26_913_600,
      insurerReceivableAmount: 26_913_600,
      customerReceivableAmount: 0,
      quoteDetail: quoteDetail({ isInsuranceVehicle: true }),
    });
    render(
      <GarageCaseEntryInsurance
        record={record}
        preTaxAmount={24_920_000}
        linesWithTax={24_920_000}
      />,
    );
    expect(screen.queryByTestId("garage-case-insurance-split-tax")).toBeNull();
    expect(
      screen.getByText("Tổng, BH trả và khách trả lấy theo số liệu đã lưu"),
    ).toBeTruthy();
  });
});
