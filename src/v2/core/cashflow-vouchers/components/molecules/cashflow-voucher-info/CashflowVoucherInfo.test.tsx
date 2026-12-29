import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";
import { CashflowVoucherInfo } from "./CashflowVoucherInfo";

const record: CashflowVoucherRecord = {
  id: "v1",
  voucherCode: "PC-009",
  voucherType: "PAYMENT",
  status: "PAID",
  transDate: "2026-11-30",
  amount: 2000000,
  caseId: "c1",
  licensePlate: "51A-1",
  paymentMethod: "Tiền mặt",
  paymentContent: "Chi mua phụ tùng",
  partnerName: "NCC B",
  payerType: "KH",
  note: null,
  source: "MANUAL",
  createdBy: null,
  createdAt: "2026-11-30T00:00:00Z",
};

describe("CashflowVoucherInfo", () => {
  it("hiện mã, trạng thái theo loại, ngày dd/mm/yyyy, biển số khi không gắn phiếu DV", () => {
    render(
      <CashflowVoucherInfo
        record={record}
        licensePlate="51A-1"
        warningSlot={<span data-testid="warn" />}
      />,
    );
    expect(screen.getByText("PC-009")).toBeInTheDocument();
    expect(screen.getByText("Đã chi")).toBeInTheDocument();
    expect(screen.getByText("30/11/2026")).toBeInTheDocument();
    expect(screen.getByText("51A-1")).toBeInTheDocument();
    expect(screen.getByTestId("warn")).toBeInTheDocument();
    const labels = [...screen.getByTestId("drawer-info-grid").children].map(
      (el) => el.firstElementChild?.textContent,
    );
    expect(labels.slice(0, 4)).toEqual([
      "Loại",
      "Số tiền",
      "Ngày",
      "Hình thức",
    ]);
  });

  it("nội dung: mặc định in chuỗi đã lưu, có formatContent thì in nhãn module cấp", () => {
    const { rerender } = render(<CashflowVoucherInfo record={record} />);
    expect(screen.getByText("Chi mua phụ tùng")).toBeInTheDocument();
    rerender(
      <CashflowVoucherInfo
        record={record}
        formatContent={(v) => `Nhãn: ${v}`}
      />,
    );
    expect(screen.getByText("Nhãn: Chi mua phụ tùng")).toBeInTheDocument();
  });
});
