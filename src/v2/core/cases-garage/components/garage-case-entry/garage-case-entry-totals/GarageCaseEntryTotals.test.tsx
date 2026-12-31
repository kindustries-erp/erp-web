import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import {
  caseDetail,
  caseLineOf,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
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

  it("nội bộ thanh toán: trừ ở khung khách trả, tổng phiếu gồm cả khoản này", () => {
    const { onChange, wrap } = setup(
      {
        isInsuranceVehicle: true,
        wantsInvoice: true,
        discountAmount: 325_000,
        deductibleAmount: 1_500_000,
        generalCommissionAmount: 1_000_000,
        internalPaymentApplied: true,
      },
      { preTaxAmount: 3_250_000, linesWithTax: 3_510_000 },
    );
    expect(wrap).toHaveTextContent("3.079.000");
    const customer = screen.getByTestId("garage-case-entry-customer-pays");
    expect(customer).toHaveTextContent("Trừ: Nội bộ thanh toán(3)1.000.000");
    expect(customer).toHaveTextContent("Trước thuế= (1) + (2) - (3)");
    expect(customer).toHaveTextContent("(1) + (2) - (3) + (4)540.000");
    expect(customer).toHaveTextContent("540.000");
    // Nhập phần khách thực trả 700.000: miễn thường và chế tài cộng lại thành 1.700.000.
    type("Khách hàng trả", "700000");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        deductibleAmount: 1_500_000,
        penaltyAmount: 200_000,
      }),
    );
  });

  it("xe thường có nội bộ thanh toán: có khung Khách hàng trả; không có thì ẩn khung", () => {
    const { wrap } = setup(
      {
        wantsInvoice: true,
        discountAmount: 325_000,
        generalCommissionAmount: 1_000_000,
        internalPaymentApplied: true,
      },
      { preTaxAmount: 3_250_000, linesWithTax: 3_510_000 },
    );
    const customer = screen.getByTestId("garage-case-entry-customer-pays");
    expect(customer).toHaveTextContent("Trừ: Nội bộ thanh toán(2)1.000.000");
    expect(customer).toHaveTextContent("(1) - (2) + (3)2.079.000");
    expect(customer).toHaveTextContent("2.079.000");
    expect(wrap).toHaveTextContent("3.079.000");
    cleanup();
    setup({ wantsInvoice: true }, { preTaxAmount: 100, linesWithTax: 108 });
    expect(screen.queryByTestId("garage-case-entry-customer-pays")).toBeNull();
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
    const pays = (name: string) => screen.getByRole("region", { name });
    expect(pays("Bảo hiểm trả")).toHaveTextContent(
      /Trước thuế\(1\).*Tiền thuế\(2\)112\.000.*Tổng bảo hiểm trả\(1\) \+ \(2\)1\.512\.000/,
    );
    expect(pays("Khách hàng trả")).toHaveTextContent(
      /Miễn thường\(1\).*Chế tài\(2\).*Trước thuế= \(1\) \+ \(2\).*Tiền thuế\(3\)48\.000.*Tổng khách hàng trả\(1\) \+ \(2\) \+ \(3\)648\.000/,
    );
    expect(
      within(pays("Bảo hiểm trả")).queryByRole("textbox", {
        name: "Miễn thường",
      }),
    ).toBeNull();
    expect(wrap).not.toHaveTextContent("Chênh lệch");

    type("Miễn thường", "600000");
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

  it("phiếu KGara: sửa Miễn thường thì cập nhật Bảo hiểm trả sau thuế", () => {
    const { onChange } = setup(
      {
        isInsuranceVehicle: true,
        discountRate: 10,
        deductibleAmount: 500_000,
        penaltyAmount: null,
      },
      { preTaxAmount: 5_050_000, linesWithTax: 5_050_000 },
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLineOf(5_050_000)],
        quoteDetail: quoteDetail({
          isInsuranceVehicle: true,
          deductibleAmount: 500_000,
        }),
        totalAmountWithTax: 4_908_600,
        insurerReceivableAmount: 3_828_600,
        customerReceivableAmount: 1_080_000,
      }),
    );
    // (4.545.000 − 1.000.000) × 1,08: đúng số bảo hiểm trả KGara đã lưu
    const split = expect.objectContaining({
      deductibleAmount: 1_000_000,
      insurerReceivableAmount: 3_828_600,
    });
    type("Miễn thường", "1000000");
    expect(onChange).toHaveBeenLastCalledWith(split);
    type("Bảo hiểm trả", "3445000");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ insurerReceivableAmount: 3_720_600 }),
    );
  });

  it("phiếu KGara có số đã lưu không khớp: thêm Chênh lệch vào công thức", () => {
    setup(
      {
        isInsuranceVehicle: true,
        deductibleAmount: 500_000,
        penaltyAmount: null,
      },
      { preTaxAmount: 2_000_000, linesWithTax: 2_000_000 },
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLineOf(2_000_000)],
        quoteDetail: quoteDetail({
          isInsuranceVehicle: true,
          discountRate: null,
          discountAmount: null,
          deductibleAmount: 500_000,
        }),
        totalAmountWithTax: 2_000_000,
        insurerReceivableAmount: 1_200_000,
        customerReceivableAmount: 800_000,
      }),
    );
    const customer = screen.getByRole("region", { name: "Khách hàng trả" });
    expect(customer).toHaveTextContent("Chênh lệch(3)300.000");
    expect(customer).toHaveTextContent(
      "Tổng khách hàng trả(1) + (2) + (3) + (4)800.000",
    );
    expect(customer).toHaveTextContent("Tiền thuế(4)0");
  });

  it("phiếu KGara vừa bật xe bảo hiểm: tính lại theo dòng, không trộn với tổng KGara cũ", () => {
    const { wrap } = setup(
      {
        isInsuranceVehicle: true,
        wantsInvoice: true,
        discountRate: 10,
        penaltyAmount: 1_000_000,
      },
      { preTaxAmount: 3_250_000, linesWithTax: 3_510_000 },
      caseDetail({
        origin: "KGARA_SYNC",
        services: [caseLineOf(5_550_000)],
        quoteDetail: quoteDetail({ discountRate: 0, discountAmount: 0 }),
        totalAmountWithTax: 5_994_000,
        vatAmount: 444_000,
        insurerReceivableAmount: 0,
        customerReceivableAmount: 5_994_000,
      }),
    );
    expect(wrap).toHaveTextContent("Tiền thuế234.000");
    expect(wrap).toHaveTextContent("Tổng thanh toán3.159.000");
    const pays = (name: string) => screen.getByRole("region", { name });
    expect(pays("Bảo hiểm trả")).toHaveTextContent("2.079.000");
    expect(pays("Khách hàng trả")).toHaveTextContent("1.080.000");
    expect(wrap).not.toHaveTextContent("Chênh lệch");
  });

  it("gõ từng phím vào Khách hàng trả không làm mất Miễn thường đã nhập", () => {
    const record = caseDetail({ origin: "NATIVE", totalAmountWithTax: 0 });
    function Form() {
      const [draft, setDraft] = React.useState<GarageCaseQuoteDraft>({
        ...createGarageCaseQuoteDraft(record),
        discountRate: null,
        discountAmount: null,
        isInsuranceVehicle: true,
        deductibleAmount: 500_000,
        penaltyAmount: null,
      });
      return (
        <GarageCaseEntryTotals
          record={record}
          draft={draft}
          showTax={false}
          preTaxAmount={2_000_000}
          linesWithTax={2_000_000}
          onChange={setDraft}
        />
      );
    }
    render(<Form />);
    const input = box("Khách hàng trả");
    fireEvent.focus(input);
    for (const value of ["", "8", "80", "800000"])
      fireEvent.change(input, { target: { value } });
    fireEvent.blur(input);
    expect(box("Miễn thường")).toHaveValue("500.000");
    expect(box("Giảm trừ / Chế tài")).toHaveValue("300.000");
  });

  it("chưa nhập Miễn thường, Chế tài thì ô để trống", () => {
    setup(
      {
        isInsuranceVehicle: true,
        deductibleAmount: null,
        penaltyAmount: null,
      },
      { preTaxAmount: 1_000_000, linesWithTax: 1_000_000 },
    );
    expect(box("Miễn thường")).toHaveValue("");
    expect(box("Giảm trừ / Chế tài")).toHaveValue("");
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
