import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GarageSettlementReleaseModal } from "..";
import {
  insurerLine,
  settlementResult,
  settlementVoucher,
} from "../mocks/garageCaseSettlement.fixture";

const result = settlementResult({
  effects: [
    {
      type: "VOUCHER_CANCELLED",
      voucherCode: "PT-0012",
      amount: 10_000_000,
      otherDebts: 0,
    },
  ],
  outstandingBefore: 0,
  outstandingAfter: 10_000_000,
});

describe("GarageSettlementReleaseModal", () => {
  it("hủy phiếu: liệt kê ảnh hưởng, nợ tăng lại; giữ lại hoặc xác nhận", () => {
    const on = { onConfirm: vi.fn(), onClose: vi.fn() };
    render(
      <GarageSettlementReleaseModal
        line={insurerLine()}
        target={{
          kind: "voucher",
          voucher: settlementVoucher(),
          code: "PT-0012",
        }}
        result={result}
        loading={false}
        saving={false}
        {...on}
      />,
    );
    expect(screen.getByText("Hủy phiếu PT-0012")).toBeInTheDocument();
    expect(screen.getByText("Nợ tăng lại 10.000.000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Giữ lại" }));
    expect(on.onClose).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Hủy phiếu" }));
    expect(on.onConfirm).toHaveBeenCalled();
  });

  it("chưa tính xong ảnh hưởng thì chưa cho gỡ", () => {
    render(
      <GarageSettlementReleaseModal
        line={insurerLine()}
        target={{ kind: "invoice", allocationId: "a-102", code: "C26T-102" }}
        loading
        saving={false}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText("Gỡ hóa đơn C26T-102")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gỡ" })).toBeDisabled();
  });
});
