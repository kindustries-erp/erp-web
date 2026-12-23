import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { GarageInsuranceSettlementPrintSheet } from "./GarageInsuranceSettlementPrintSheet";
import {
  insuranceQuoteCase,
  printCase,
  settlementCase,
} from "./mocks/garageCasePrint.fixture";

describe("GarageRepairQuotePrintSheet", () => {
  it("hiện số lệnh, hai nhóm hạng mục, dòng hàng và tổng cộng", () => {
    const { container } = render(
      <GarageRepairQuotePrintSheet
        record={printCase()}
        header={<GaragePrintHeader companyName="Garage Demo" />}
      />,
    );
    expect(container).toHaveTextContent("PDV-2026-001");
    expect(screen.getByText("Garage Demo")).toBeTruthy();
    expect(screen.getByText("NHÂN CÔNG - DỊCH VỤ")).toBeTruthy();
    expect(screen.getByText("VẬT TƯ PHỤ TÙNG")).toBeTruthy();
    expect(screen.getByText("Dầu nhớt")).toBeTruthy();
    expect(screen.getByText("Tổng Cộng NHÂN CÔNG - DỊCH VỤ")).toBeTruthy();
    const totals = within(screen.getByTestId("print-quote-totals"));
    expect(totals.getAllByText("5,882,000")).toHaveLength(3);
    const lines = screen.getByTestId("print-quote-lines");
    expect(lines).toHaveTextContent("6.6");
    expect(lines).toHaveTextContent("2,112,000");
    expect(lines).toHaveTextContent("0%");
    expect(container).toHaveTextContent("Năm triệu tám trăm tám mươi hai");
    expect(screen.getByText("Nguyễn Văn A")).toBeTruthy();
  });
});

describe("GaragePrintHeader", () => {
  it("địa chỉ nhiều chi nhánh (ngăn bằng ;) in mỗi chi nhánh một dòng, không thêm nhãn", () => {
    render(
      <GaragePrintHeader
        companyName="Garage Demo"
        address="CN1: 66 Phổ Quang; CN2: 554 Lê Văn Lương"
        phone="0853.64.65.66"
      />,
    );
    expect(screen.getByText("CN1: 66 Phổ Quang")).toBeTruthy();
    expect(screen.getByText("CN2: 554 Lê Văn Lương")).toBeTruthy();
    expect(screen.getByText("Hotline: 0853.64.65.66")).toBeTruthy();
  });

  it("một địa chỉ thì in kèm nhãn Địa chỉ", () => {
    render(<GaragePrintHeader companyName="Garage Demo" address="12 NVL" />);
    expect(screen.getByText("Địa chỉ: 12 NVL")).toBeTruthy();
  });
});

describe("GarageRepairQuotePrintSheet ghi chú sửa chữa", () => {
  it("có ghi chú thì in khung Ghi chú dưới ghi chú bảo hành; không có thì bỏ", () => {
    const { rerender } = render(
      <GarageRepairQuotePrintSheet
        record={{ ...printCase(), completionNote: "Lần sau thay má phanh" }}
      />,
    );
    expect(screen.getByTestId("print-quote-completion-note").textContent).toBe(
      "Ghi chú: Lần sau thay má phanh",
    );
    rerender(
      <GarageRepairQuotePrintSheet
        record={{ ...printCase(), completionNote: "  " }}
      />,
    );
    expect(screen.queryByTestId("print-quote-completion-note")).toBeNull();
  });
});

describe("GarageExpectedProfitPrintSheet", () => {
  it("hiện số phiếu, yêu cầu sửa chữa, cột giá vốn và lãi tạm tính", () => {
    const { container } = render(
      <GarageExpectedProfitPrintSheet
        record={printCase()}
        printDate={new Date(2026, 4, 7)}
      />,
    );
    expect(container).toHaveTextContent("PDV-2026-001");
    expect(container).toHaveTextContent("Ngày 07 tháng 05 năm 2026");
    expect(screen.getByText("Kiểm tra tổng quát, thay dầu")).toBeTruthy();
    expect(screen.getByText("TT ĐG VỐN")).toBeTruthy();
    expect(screen.getByText("190.000")).toBeTruthy();
    const totals = within(screen.getByTestId("print-profit-totals"));
    expect(totals.getByText("Lãi tạm tính")).toBeTruthy();
    expect(totals.getAllByText("4.443.000")).toHaveLength(2);
  });
});

describe("GarageInsuranceSettlementPrintSheet", () => {
  it("in tiêu đề, dòng Bảo hiểm, bảng hạng mục không có cột KHTT/BHTT và bảng chia", () => {
    const { container } = render(
      <GarageInsuranceSettlementPrintSheet record={settlementCase()} />,
    );
    expect(screen.getByText("QUYẾT TOÁN LỆNH")).toBeTruthy();
    expect(container).toHaveTextContent("Bảo hiểm: Bảo hiểm DBV");
    const lines = within(screen.getByTestId("print-settlement-lines"));
    expect(lines.getByText("Đơn giá XHĐ")).toBeTruthy();
    expect(lines.queryByText("KHTT")).toBeNull();
    expect(lines.getByText("2.144.000")).toBeTruthy();
    expect(lines.getByText("1.800.000")).toBeTruthy();
    const adjust = within(screen.getByTestId("print-settlement-adjustments"));
    expect(adjust.getByText("10,00%")).toBeTruthy();
    expect(adjust.getByText("500.000")).toBeTruthy();
    const split = within(screen.getByTestId("print-settlement-split"));
    expect(split.getByText("540.000")).toBeTruthy();
    expect(split.getByText("1.404.000")).toBeTruthy();
    expect(split.getByText("1.944.000")).toBeTruthy();
    expect(screen.getByText("Trần Xuân Sơn")).toBeTruthy();
  });
});

describe("GarageRepairQuotePrintSheet xe bảo hiểm", () => {
  it("in mẫu tách KHTT/BHTT, dịch vụ trên phụ tùng dưới và bảng chia theo bên trả", () => {
    const { container } = render(
      <GarageRepairQuotePrintSheet record={insuranceQuoteCase()} />,
    );
    expect(screen.getByText("BÁO GIÁ SỬA CHỮA")).toBeTruthy();
    expect(container).toHaveTextContent(
      "Bảo hiểm: Tổng Công ty Bảo Hiểm Bảo Việt",
    );
    expect(screen.queryByTestId("print-quote-lines")).toBeNull();
    const lines = screen.getByTestId("print-insurance-quote-lines");
    const text = lines.textContent ?? "";
    expect(within(lines).getByText("KHTT")).toBeTruthy();
    expect(within(lines).getByText("781,671")).toBeTruthy();
    expect(text.indexOf("Sơn nắp cabo")).toBeLessThan(
      text.indexOf("Đèn xi nhan trước trái"),
    );
    const adjust = within(
      screen.getByTestId("print-insurance-quote-adjustments"),
    );
    expect(adjust.getByText("0.00%")).toBeTruthy();
    expect(adjust.getByText("925,926")).toBeTruthy();
    const split = within(screen.getByTestId("print-settlement-split"));
    ["1,708,426", "489,326", "6,605,900", "8,451,000"].forEach((value) =>
      expect(split.getByText(value)).toBeTruthy(),
    );
  });
});
