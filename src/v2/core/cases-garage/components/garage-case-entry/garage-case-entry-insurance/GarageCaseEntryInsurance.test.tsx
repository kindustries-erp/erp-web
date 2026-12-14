import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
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
    // Sau chiết khấu 5% = 9.500.000; trừ 700.000 = 8.800.000; Tổng sau thuế = 10.450.000; KH trả = 2.450.000
    expect(screen.getByText("9.500.000 ₫")).toBeTruthy();
    expect(screen.getByText("8.800.000 ₫")).toBeTruthy();
    expect(screen.getByText("10.450.000 ₫")).toBeTruthy();
    expect(screen.getByText("2.450.000 ₫")).toBeTruthy();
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
});
