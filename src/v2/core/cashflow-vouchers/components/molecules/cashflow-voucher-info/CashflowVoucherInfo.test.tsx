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
  it("hiện mã, trạng thái theo loại, ngày dd/mm/yyyy, mã phiếu DV; phiếu chi ẩn bên trả", () => {
    render(
      <CashflowVoucherInfo
        record={record}
        caseCode="PDV001"
        warningSlot={<span data-testid="warn" />}
      />,
    );
    expect(screen.getByText("PC-009")).toBeInTheDocument();
    expect(screen.getByText("Đã chi")).toBeInTheDocument();
    expect(screen.getByText("30/11/2026")).toBeInTheDocument();
    expect(screen.getByText("PDV001")).toBeInTheDocument();
    expect(screen.getByTestId("warn")).toBeInTheDocument();
    expect(screen.getByText("Bên trả").nextSibling).toHaveTextContent("—");
  });
});
