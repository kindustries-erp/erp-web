import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseFinancials.locale";
import { financialSummary } from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseFinancialsView } from "./GarageCaseFinancialsView";

const receivables = () => screen.getByTestId("garage-case-receivables");
const payables = () => screen.getByTestId("garage-case-payables");

describe("GarageCaseFinancialsView", () => {
  it("không xem được công nợ: vẫn thấy tổng và phần của từng bên", () => {
    render(<GarageCaseFinancialsView summary={financialSummary()} />);
    expect(receivables()).toHaveTextContent("10.000.000");
    expect(receivables()).toHaveTextContent(/Khách hàng.*Bảo hiểm/);
    expect(payables()).toHaveTextContent("5.000.000");
  });

  it("có danh sách khoản: tổng gọn một dòng, không lặp lại từng bên", () => {
    render(
      <GarageCaseFinancialsView summary={financialSummary()}>
        <p>danh sách</p>
      </GarageCaseFinancialsView>,
    );
    expect(receivables()).toHaveTextContent(
      "10.000.000 ₫ · Đã thu 7.000.000 ₫ · Còn phải thu 3.000.000 ₫",
    );
    expect(payables()).toHaveTextContent(
      "5.000.000 ₫ · Đã chi 2.000.000 ₫ · Còn phải chi 3.000.000 ₫",
    );
    expect(receivables()).not.toHaveTextContent("Khách hàng");
    expect(screen.getByText("danh sách")).toBeInTheDocument();
  });

  it.each([true, false])(
    "số bất thường luôn hiện, có danh sách khoản: %s",
    (withLines) => {
      const summary = financialSummary();
      summary.payable = {
        ...summary.payable,
        amount: 4_700_000,
        commissionPaid: 150_000,
        supplierExcess: 77_000,
        overPaid: 66_000,
      };
      summary.receivable = {
        ...summary.receivable,
        unassignedCommission: 310_000,
        overCollected: 55_000,
        checkPayer: true,
      };
      render(
        <GarageCaseFinancialsView summary={summary}>
          {withLines && <p>danh sách</p>}
        </GarageCaseFinancialsView>,
      );
      for (const amount of ["300.000", "150.000", "77.000", "66.000"]) {
        expect(payables()).toHaveTextContent(amount);
      }
      expect(receivables()).toHaveTextContent("310.000");
      expect(receivables()).toHaveTextContent("55.000");
      expect(receivables()).toHaveTextContent("kiểm tra người trả");
    },
  );

  it("phiếu chưa hoàn thành: số để trống, có lời giải thích", () => {
    const base = financialSummary();
    render(
      <GarageCaseFinancialsView
        summary={{
          ...base,
          receivable: { ...base.receivable, outstanding: null },
          payable: { ...base.payable, cost: null, amount: null },
        }}
      />,
    );
    expect(payables()).toHaveTextContent("—");
    expect(payables()).toHaveTextContent("hoàn thành");
  });

  it("đang tải hoặc lỗi thì không hiện số", () => {
    const { rerender } = render(<GarageCaseFinancialsView loading />);
    expect(screen.queryByTestId("garage-case-financials")).toBeNull();
    rerender(<GarageCaseFinancialsView failed />);
    expect(screen.getByRole("alert")).toHaveTextContent("Không tải được");
  });
});
