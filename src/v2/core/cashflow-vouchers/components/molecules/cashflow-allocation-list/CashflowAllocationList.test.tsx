import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import type { CashflowVoucherAllocation } from "../../../domain/types/cashflowVoucher.types";
import { CashflowAllocationList } from "./CashflowAllocationList";

const base: CashflowVoucherAllocation = {
  id: "a1",
  debtId: "d1",
  caseCode: "PDV001",
  licensePlate: "51A-1",
  direction: "RECEIVABLE",
  partyCode: "KH1",
  partyName: "Khách A",
  amount: 300000,
  transDate: "2026-11-30",
  reversedAt: null,
  reversalOfId: null,
};

describe("CashflowAllocationList", () => {
  it("phiếu không gắn phiếu DV thì giải thích vì sao không trừ nợ", () => {
    render(<CashflowAllocationList rows={[]} hasCase={false} />);
    expect(screen.getByTestId("cashflow-allocations-empty")).toHaveTextContent(
      "không tự trừ công nợ",
    );
  });

  it("tổng đang trừ bỏ dòng đã đảo và dòng đảo", () => {
    render(
      <CashflowAllocationList
        hasCase
        rows={[
          base,
          { ...base, id: "a2", amount: 100000, reversedAt: "2026-12-01" },
          {
            ...base,
            id: "a3",
            amount: -100000,
            reversedAt: "2026-12-01",
            reversalOfId: "a2",
          },
        ]}
      />,
    );
    expect(screen.getByText("Đang trừ")).toBeInTheDocument();
    expect(screen.getByText("Đã đảo")).toBeInTheDocument();
    expect(screen.getByText("Dòng đảo")).toBeInTheDocument();
    expect(
      screen.getByText(/Đang trừ tổng cộng: 300\.000/),
    ).toBeInTheDocument();
  });
});
