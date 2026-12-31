import { cleanup, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryTotals } from "./GarageCaseEntryTotals";

const WARNING = /Chưa tải được thuế suất VAT/;

const setup = (
  defaultVatRate: number | null,
  linesWithTax = 10_000_000,
  isInsuranceVehicle = true,
) => {
  const record = {
    ...caseDetail({ origin: "NATIVE", totalAmountWithTax: 0 }),
    defaultVatRate,
  };
  render(
    <GarageCaseEntryTotals
      record={record}
      draft={{
        ...createGarageCaseQuoteDraft(record),
        discountRate: null,
        discountAmount: null,
        isInsuranceVehicle,
        insuranceSplitWithTax: true,
      }}
      showTax
      onChange={() => undefined}
      preTaxAmount={10_000_000}
      linesWithTax={linesWithTax}
    />,
  );
};

describe("GarageCaseEntryTotals: thuế suất mặc định", () => {
  it("cảnh báo khi cần mức mặc định mà chưa tải được", () => {
    setup(null);
    expect(screen.getByText(WARNING)).toBeInTheDocument();
  });

  it("không cảnh báo khi đã có mức, dòng đã ghi VAT, hoặc xe không bảo hiểm", () => {
    setup(10);
    expect(screen.queryByText(WARNING)).not.toBeInTheDocument();
    expect(screen.getByTestId("garage-case-entry-totals")).toHaveTextContent(
      "Tổng thanh toán11.000.000",
    );
    cleanup();
    setup(null, 10_800_000);
    expect(screen.queryByText(WARNING)).not.toBeInTheDocument();
    cleanup();
    setup(null, 10_000_000, false);
    expect(screen.queryByText(WARNING)).not.toBeInTheDocument();
  });
});
