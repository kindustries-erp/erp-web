import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryTotals } from "./GarageCaseEntryTotals";

const setup = (
  patch: Partial<GarageCaseQuoteDraft>,
  amounts: { preTaxAmount: number; linesWithTax: number },
  record = caseDetail({ origin: "NATIVE", totalAmountWithTax: 0 }),
) => {
  const draft = {
    ...createGarageCaseQuoteDraft(record),
    discountRate: null,
    discountAmount: null,
    ...patch,
  };
  const onChange = vi.fn();
  render(
    <GarageCaseEntryTotals
      record={record}
      draft={draft}
      showTax={draft.wantsInvoice}
      onChange={onChange}
      {...amounts}
    />,
  );
  return { onChange, wrap: screen.getByTestId("garage-case-entry-totals") };
};
const box = (name: string) => screen.getByRole("textbox", { name });
const type = (name: string, value: string) => {
  fireEvent.change(box(name), { target: { value } });
  fireEvent.blur(box(name));
};

describe("GarageCaseEntryTotals", () => {
  it("xe thường: chiết khấu 10%, thuế và tổng thanh toán; không có phần bảo hiểm", () => {
    const { wrap } = setup(
      { discountRate: 10, wantsInvoice: true },
      { preTaxAmount: 1_000_000, linesWithTax: 1_080_000 },
    );
    expect(wrap).toHaveTextContent("-100.000");
    expect(wrap).toHaveTextContent("Sau chiết khấu (trước VAT)900.000");
    expect(wrap).toHaveTextContent("Tiền thuế72.000");
    expect(wrap).toHaveTextContent("Tổng thanh toán972.000");
    expect(wrap).not.toHaveTextContent("Bảo hiểm trả");
  });

  it("không xuất hóa đơn, không chiết khấu thì chỉ còn tổng hạng mục và tổng thanh toán", () => {
    const { wrap } = setup(
      { wantsInvoice: false },
      { preTaxAmount: 1_000_000, linesWithTax: 1_000_000 },
    );
    expect(wrap).not.toHaveTextContent("Tiền thuế");
    expect(wrap).not.toHaveTextContent("Chiết khấu");
    expect(wrap).toHaveTextContent("Tổng thanh toán1.000.000");
  });

  it("xe bảo hiểm: tự tính phần bảo hiểm và khách trả, sửa ô nào thì tính lại ô kia", () => {
    const { onChange, wrap } = setup(
      {
        isInsuranceVehicle: true,
        wantsInvoice: true,
        deductibleAmount: 500_000,
        penaltyAmount: 100_000,
      },
      { preTaxAmount: 2_000_000, linesWithTax: 2_160_000 },
    );
    // 2.000.000 − 600.000 = 1.400.000 trước thuế, thuế 8% thành 1.512.000
    expect(box("Bảo hiểm trả")).toHaveValue("1.400.000");
    expect(box("Khách hàng trả")).toHaveValue("600.000");
    expect(wrap).toHaveTextContent("Sau thuế: 1.512.000");

    type("Miễn thường (KH chịu)", "600000");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ deductibleAmount: 600_000 }),
    );
    const split = expect.objectContaining({
      deductibleAmount: 500_000,
      penaltyAmount: 300_000,
    });
    type("Bảo hiểm trả", "1200000");
    expect(onChange).toHaveBeenLastCalledWith(split);
    type("Khách hàng trả", "800000");
    expect(onChange).toHaveBeenLastCalledWith(split);
  });

  it("phiếu KGara: sửa Miễn thường thì cập nhật Bảo hiểm trả", () => {
    const { onChange } = setup(
      {
        isInsuranceVehicle: true,
        discountRate: 10,
        deductibleAmount: 71_640,
        penaltyAmount: 644_760,
      },
      { preTaxAmount: 5_050_000, linesWithTax: 5_050_000 },
      caseDetail({
        origin: "KGARA_SYNC",
        totalAmountWithTax: 4_908_600,
        insurerReceivableAmount: 3_828_600,
        customerReceivableAmount: 1_080_000,
      }),
    );
    type("Miễn thường (KH chịu)", "1000000");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        deductibleAmount: 1_000_000,
        insurerReceivableAmount: 2_900_240,
      }),
    );
  });

  it("chỉ xem thì không có ô nhập", () => {
    render(
      <GarageCaseEntryTotals
        record={caseDetail({ origin: "NATIVE" })}
        preTaxAmount={1_000_000}
        linesWithTax={1_000_000}
        showTax={false}
      />,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
