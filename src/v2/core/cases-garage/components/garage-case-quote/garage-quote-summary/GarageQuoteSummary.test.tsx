import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import { caseDetail, quoteDetail } from "../mocks/garageQuote.fixture";
import { GarageQuoteSummary } from "./GarageQuoteSummary";
import { sumQuoteAmounts } from "./GarageQuoteSummary.sections";

const section = (key: string) =>
  screen.getByTestId(`garage-quote-summary-${key}`);

describe("GarageQuoteSummary", () => {
  it("hiện trước chiết khấu, chiết khấu, sau chiết khấu đúng theo báo giá", () => {
    render(<GarageQuoteSummary record={caseDetail()} />);
    expect(section("value")).toHaveTextContent("10.000.000");
    expect(section("value")).toHaveTextContent("1.000.000");
    expect(section("value")).toHaveTextContent("9.000.000");
    expect(section("value")).toHaveTextContent("10%");
    expect(section("settlement")).not.toHaveTextContent(/Khấu trừ|Deductible/);
  });

  it("xe bảo hiểm có khấu trừ, chế tài và hoa hồng kèm tên", () => {
    render(
      <GarageQuoteSummary
        record={caseDetail({
          quoteDetail: quoteDetail({
            isInsuranceVehicle: true,
            deductibleAmount: 500_000,
            penaltyAmount: 250_000,
            brokerCommissionAmount: 300_000,
            brokerName: "Người A",
          }),
        })}
      />,
    );
    expect(section("settlement")).toHaveTextContent("750.000");
    expect(section("commission")).toHaveTextContent("Người A");
    expect(section("commission")).toHaveTextContent("300.000");
  });

  it("không có đầu báo giá thì không suy ra số 0, không có khối lãi hay giá vốn", () => {
    render(
      <GarageQuoteSummary
        record={caseDetail({
          quoteDetail: null,
          vatAmount: null,
          totalAmountWithTax: null,
          customerReceivableAmount: null,
          insurerReceivableAmount: null,
        })}
      />,
    );
    const all = screen.getByTestId("garage-quote-summary");
    expect(all).not.toHaveTextContent(/\d/);
    expect(all).not.toHaveTextContent(/lãi|giá vốn|profit/i);
    expect(sumQuoteAmounts(null, undefined)).toBeNull();
    expect(sumQuoteAmounts(0, null)).toBe(0);
  });
});
