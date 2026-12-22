import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GARAGE_ENTRY_LINE_LAYOUT } from "./GarageCaseEntryLines.columns";
import { GarageCaseEntrySummaryTable } from "./GarageCaseEntrySummaryTable";
import "../garageCaseEntry.locale";

describe("GarageCaseEntrySummaryTable", () => {
  it("render đúng colgroup thẳng cột với bảng Hạng mục và tính Tổng thanh toán khi không bảo hiểm", () => {
    const record = caseDetail({ origin: "NATIVE", totalAmountWithTax: 0 });
    const draft = createGarageCaseQuoteDraft(record);
    draft.discountRate = 10;

    render(
      <GarageCaseEntrySummaryTable
        record={record}
        quoteDraft={draft}
        preTaxAmount={1_000_000}
        linesWithTax={1_080_000}
        onQuoteChange={vi.fn()}
      />,
    );

    const wrap = screen.getByTestId("garage-case-entry-summary-table");
    const cols = wrap.querySelectorAll("colgroup col");
    // Mặc định không có cột giá vốn và GCN
    expect(cols).toHaveLength(Object.keys(GARAGE_ENTRY_LINE_LAYOUT).length - 2);
    expect(wrap).toHaveTextContent("Sau chiết khấu (trước VAT)");
    expect(wrap).toHaveTextContent("-100.000");
    expect(wrap).toHaveTextContent("900.000");
    expect(wrap).toHaveTextContent("72.000");
    expect(wrap).toHaveTextContent("972.000");
  });

  it("bật Xuất hóa đơn trên thanh header của bảng; Xe bảo hiểm đã chuyển lên Thông tin khách hàng", () => {
    const record = caseDetail({ origin: "NATIVE" });
    const draft = createGarageCaseQuoteDraft(record);
    draft.wantsInvoice = false;
    draft.isInsuranceVehicle = false;
    const onQuoteChange = vi.fn();

    render(
      <GarageCaseEntrySummaryTable
        record={record}
        quoteDraft={draft}
        preTaxAmount={1_000_000}
        linesWithTax={1_000_000}
        onQuoteChange={onQuoteChange}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Xuất hóa đơn" }));
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ wantsInvoice: true }),
    );
    expect(screen.queryByRole("switch", { name: "Xe bảo hiểm" })).toBeNull();
  });

  it("hiện Miễn thường, Giảm trừ/Chế tài, Bảo hiểm trả và Khách hàng trả khi bật Xe bảo hiểm", () => {
    const record = caseDetail({ origin: "NATIVE" });
    const draft = createGarageCaseQuoteDraft(record);
    draft.discountRate = null;
    draft.discountAmount = null;
    draft.isInsuranceVehicle = true;
    draft.wantsInvoice = true;
    draft.deductibleAmount = 500_000;
    draft.penaltyAmount = 100_000;
    const onQuoteChange = vi.fn();

    render(
      <GarageCaseEntrySummaryTable
        record={record}
        quoteDraft={draft}
        preTaxAmount={2_000_000}
        linesWithTax={2_160_000}
        onQuoteChange={onQuoteChange}
      />,
    );

    const wrap = screen.getByTestId("garage-case-entry-summary-table");
    expect(wrap).toHaveTextContent("Miễn thường (KH chịu)");
    expect(wrap).toHaveTextContent("Giảm trừ / Chế tài (KH chịu)");
    expect(wrap).toHaveTextContent("Khách hàng trả");
    expect(wrap).toHaveTextContent("Bảo hiểm trả");
    const customerInputEl = screen.getByRole("textbox", {
      name: "Khách hàng trả",
    });
    const insurerInputEl = screen.getByRole("textbox", {
      name: "Bảo hiểm trả",
    });
    expect(
      customerInputEl.compareDocumentPosition(insurerInputEl) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // Sau CK 2.000.000 - (500.000 + 100.000) = 1.400.000 trước thuế; thuế 8% = 112.000; sau thuế = 1.512.000
    expect(screen.getByRole("textbox", { name: "Bảo hiểm trả" })).toHaveValue(
      "1.400.000",
    );
    expect(screen.getByRole("textbox", { name: "Khách hàng trả" })).toHaveValue(
      "600.000",
    );
    expect(wrap).toHaveTextContent("112.000");
    expect(wrap).toHaveTextContent("1.512.000");

    const dedInput = screen.getByRole("textbox", {
      name: "Miễn thường (KH chịu)",
    });
    fireEvent.change(dedInput, { target: { value: "600000" } });
    fireEvent.blur(dedInput);
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ deductibleAmount: 600_000 }),
    );

    const insurerInput = screen.getByRole("textbox", { name: "Bảo hiểm trả" });
    fireEvent.change(insurerInput, { target: { value: "1200000" } });
    fireEvent.blur(insurerInput);
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({
        deductibleAmount: 500_000,
        penaltyAmount: 300_000,
      }),
    );

    const customerInput = screen.getByRole("textbox", {
      name: "Khách hàng trả",
    });
    fireEvent.change(customerInput, { target: { value: "800000" } });
    fireEvent.blur(customerInput);
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({
        deductibleAmount: 500_000,
        penaltyAmount: 300_000,
      }),
    );
  });

  it("ẩn các cột thuế khi showTax=false", () => {
    const record = caseDetail({ origin: "NATIVE" });
    const draft = createGarageCaseQuoteDraft(record);
    draft.wantsInvoice = false;
    draft.discountRate = null;
    draft.discountAmount = null;

    render(
      <GarageCaseEntrySummaryTable
        record={record}
        quoteDraft={draft}
        preTaxAmount={1_000_000}
        linesWithTax={1_000_000}
        showTax={false}
        onQuoteChange={vi.fn()}
      />,
    );

    const cols = screen
      .getByTestId("garage-case-entry-summary-table")
      .querySelectorAll("colgroup col");
    expect(cols).toHaveLength(Object.keys(GARAGE_ENTRY_LINE_LAYOUT).length - 5);
  });

  it("showCost: thêm cột giá vốn và GCN để thẳng cột với bảng Hạng mục", () => {
    const record = caseDetail({ origin: "NATIVE" });
    render(
      <GarageCaseEntrySummaryTable
        record={record}
        preTaxAmount={1_000_000}
        linesWithTax={1_080_000}
        showCost
      />,
    );
    const cols = screen
      .getByTestId("garage-case-entry-summary-table")
      .querySelectorAll("colgroup col");
    expect(cols).toHaveLength(Object.keys(GARAGE_ENTRY_LINE_LAYOUT).length);
  });

  it("phiếu KGARA_SYNC: sửa Miễn thường thì tự cập nhật Bảo hiểm trả", () => {
    const record = caseDetail({
      origin: "KGARA_SYNC",
      totalAmountWithTax: 4_908_600,
      insurerReceivableAmount: 3_828_600,
      customerReceivableAmount: 1_080_000,
    });
    const draft = createGarageCaseQuoteDraft(record);
    draft.isInsuranceVehicle = true;
    draft.discountRate = 10;
    draft.deductibleAmount = 71_640;
    draft.penaltyAmount = 644_760;
    const onQuoteChange = vi.fn();

    render(
      <GarageCaseEntrySummaryTable
        record={record}
        quoteDraft={draft}
        preTaxAmount={5_050_000}
        linesWithTax={5_050_000}
        onQuoteChange={onQuoteChange}
      />,
    );

    const dedInput = screen.getByRole("textbox", {
      name: "Miễn thường (KH chịu)",
    });
    fireEvent.change(dedInput, { target: { value: "1000000" } });
    fireEvent.blur(dedInput);
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({
        deductibleAmount: 1_000_000,
        insurerReceivableAmount: 2_900_240,
      }),
    );
  });
});
