import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { GaragePrintHeader } from "./GaragePrintHeader";
import { GarageExpectedProfitPrintSheet } from "./GarageExpectedProfitPrintSheet";
import { GarageRepairQuotePrintSheet } from "./GarageRepairQuotePrintSheet";
import { printCase } from "./mocks/garageCasePrint.fixture";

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
    expect(totals.getAllByText("5.882.000")).toHaveLength(3);
    expect(container).toHaveTextContent("Năm triệu tám trăm tám mươi hai");
    expect(screen.getByText("Nguyễn Văn A")).toBeTruthy();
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
