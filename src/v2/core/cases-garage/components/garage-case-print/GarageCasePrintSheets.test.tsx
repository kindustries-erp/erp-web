import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairOrderPrintSheet } from "./GarageRepairOrderPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { GarageInsuranceSettlementPrintSheet } from "./GarageInsuranceSettlementPrintSheet";
import {
  insuranceQuoteCase,
  overpaidInsuranceCase,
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

/** Nhãn đầu dòng → các ô còn lại của bảng chia theo bên trả. */
const splitRow = (label: string) => {
  const cell = within(screen.getByTestId("print-settlement-split")).queryByText(
    label,
  );
  return cell
    ? [...cell.closest("tr")!.querySelectorAll("td")]
        .slice(1)
        .map((td) => td.textContent)
    : null;
};

describe("Đã TT, Còn phải TT, Thu dư", () => {
  it("báo giá xe thường: thu quá thì còn lại 0 và có dòng Thu dư; đủ thì bỏ dòng", () => {
    const { rerender } = render(
      <GarageRepairQuotePrintSheet
        record={printCase({ paidAmount: 5_903_600 })}
      />,
    );
    const totals = screen.getByTestId("print-quote-totals");
    expect(totals).toHaveTextContent("Còn phải TT:0");
    expect(totals).toHaveTextContent("Thu dư:21,600");
    rerender(
      <GarageRepairQuotePrintSheet
        record={printCase({ paidAmount: 5_882_000 })}
      />,
    );
    expect(screen.queryByText("Thu dư:")).toBeNull();
  });

  it("báo giá xe bảo hiểm dừng ở Tổng cộng; quyết toán lệnh tách đã trả theo từng bên", () => {
    const record = overpaidInsuranceCase();
    const { unmount } = render(<GarageRepairQuotePrintSheet record={record} />);
    expect(splitRow("Tổng cộng")).not.toBeNull();
    for (const label of ["Đã TT", "Còn phải TT", "Thu dư"])
      expect(splitRow(label)).toBeNull();
    unmount();
    render(<GarageInsuranceSettlementPrintSheet record={record} />);
    expect(splitRow("Đã TT")).toEqual(["0", "2.105.100", "0", "2.105.100"]);
    expect(splitRow("Còn phải TT")).toEqual([
      "0",
      "0",
      "6.605.900",
      "6.605.900",
    ]);
    expect(splitRow("Thu dư")).toEqual(["0", "260.000", "0", "260.000"]);
  });

  it("đã thu mà sổ không dùng được: cột từng bên in gạch", () => {
    render(
      <GarageInsuranceSettlementPrintSheet
        record={{ ...overpaidInsuranceCase(), payerCollection: null }}
      />,
    );
    expect(splitRow("Đã TT")).toEqual(["0", "—", "—", "2.105.100"]);
    expect(splitRow("Thu dư")).toBeNull();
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
    expect(
      lines.getAllByRole("columnheader").map((th) => th.textContent),
    ).toEqual([
      "STT",
      "Tên công việc",
      "ĐVT",
      "SL",
      "% VAT",
      "Đơn giá",
      "Thành tiền",
      "Giảm",
      "Tổng thành",
    ]);
    expect(lines.queryByText("KHTT")).toBeNull();
    expect(lines.getByText("2.144.000")).toBeTruthy();
    expect(lines.queryByText("1.800.000")).toBeNull();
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

describe("GarageInsuranceSettlementPrintSheet xe thường", () => {
  /** 5.882.000, nội bộ chịu 82.000, thuế 8% trên phần còn lại: khách phải trả 6.264.000, đã trả 1.000.000. */
  const internalCase = () => {
    const record = printCase({
      totalAmountWithTax: 6_264_000,
      vatAmount: 464_000,
      paidAmount: 1_000_000,
    });
    return {
      ...record,
      quoteDetail: {
        ...record.quoteDetail!,
        generalCommissionAmount: 82_000,
        internalPaymentApplied: true,
      },
    };
  };
  const totalsText = () => screen.getByTestId("print-quote-totals").textContent;

  it("dùng mẫu báo giá, chỉ đổi tiêu đề", () => {
    const quote = render(<GarageRepairQuotePrintSheet record={printCase()} />);
    const quoteText = quote.container.textContent ?? "";
    quote.unmount();
    const { container } = render(
      <GarageInsuranceSettlementPrintSheet record={printCase()} />,
    );
    expect(
      screen.getByTestId("garage-insurance-settlement-print-sheet"),
    ).toBeTruthy();
    expect(screen.queryByTestId("print-settlement-split")).toBeNull();
    expect(container.textContent).toBe(
      quoteText.replace("BÁO GIÁ SỬA CHỮA", "QUYẾT TOÁN LỆNH"),
    );
  });

  it("nội bộ thanh toán nằm trong Đã TT, Tổng cộng gồm khoản này; báo giá giữ dòng riêng", () => {
    const { container, unmount } = render(
      <GarageInsuranceSettlementPrintSheet record={internalCase()} />,
    );
    expect(totalsText()).toBe(
      "Cộng:5,882,000Tổng CK:0Thuế VAT:464,000Tổng cộng:6,346,000Đã TT:1,082,000Còn phải TT:5,264,000",
    );
    expect(container).toHaveTextContent("Sáu triệu ba trăm bốn mươi sáu");
    unmount();
    render(<GarageRepairQuotePrintSheet record={internalCase()} />);
    expect(totalsText()).toContain("Nội bộ thanh toán:82,000");
    expect(totalsText()).toContain("Đã TT:1,000,000");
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

describe("GarageRepairOrderPrintSheet", () => {
  it("in hạng mục theo hai nhóm, không có giá, để trống Đơn giá, KTV và Ghi chú", () => {
    const { container } = render(
      <GarageRepairOrderPrintSheet record={printCase()} />,
    );
    expect(screen.getByText("Lệnh sửa chữa")).toBeTruthy();
    expect(container).toHaveTextContent("Số lệnh: PDV-2026-001");
    expect(container).toHaveTextContent("Điện thoại: 0912 345 678");
    expect(container).not.toHaveTextContent("Mã số thuế");
    const lines = screen.getByTestId("print-order-lines");
    expect(
      [...lines.querySelectorAll("th")].map((th) => th.textContent),
    ).toEqual([
      "STT",
      "Mã số",
      "Nội dung sửa chữa",
      "SL",
      "Đơn giá",
      "KTV",
      "Ghi chú",
    ]);
    const row = within(lines).getByText("Dầu nhớt").closest("tr");
    expect([...(row?.children ?? [])].map((td) => td.textContent)).toEqual([
      "1",
      "PT3",
      "Dầu nhớt",
      "6.6",
      "",
      "",
      "",
    ]);
    expect(lines).toHaveTextContent("Tổng Cộng VẬT TƯ PHỤ TÙNG");
    expect(container).not.toHaveTextContent(/320[.,]000|5[.,]882[.,]000/);
  });

  it("xe bảo hiểm dùng cùng mẫu; thiếu SĐT thì in dòng chấm", () => {
    const record = insuranceQuoteCase();
    const { container } = render(
      <GarageRepairOrderPrintSheet
        record={{
          ...record,
          customerPhone: null,
          quoteDetail: { ...record.quoteDetail!, customerPhone: null },
        }}
      />,
    );
    expect(container).toHaveTextContent(/Điện thoại: \.{21}/);
    expect(container).not.toHaveTextContent("BHTT");
  });
});
