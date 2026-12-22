import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { changedVoucherBalances } from "./changedVoucherBalances";
import { GarageVoucherBalancesModal } from "./GarageVoucherBalancesModal";

const balance = (id: string, adding: number) => ({
  ref: { type: "DEBT_GARAGE", id, code: `PDV-${id}` },
  total: 100,
  used: 0,
  adding,
  remaining: 100 - adding,
});

describe("changedVoucherBalances", () => {
  it("giữ khoản bị trừ thêm hoặc trả lại, bỏ khoản không đổi", () => {
    const list = [balance("1", 40), balance("2", 0), balance("3", -10)];
    expect(changedVoucherBalances(list).map((b) => b.ref.id)).toEqual([
      "1",
      "3",
    ]);
  });
});

describe("GarageVoucherBalancesModal", () => {
  it("hiện mã phiếu, khoản nợ và số còn nợ; bấm Đóng thì báo ra ngoài", async () => {
    const onClose = vi.fn();
    render(
      <GarageVoucherBalancesModal
        result={{ voucherCode: "PT-1", balances: [balance("1", 40)] }}
        onClose={onClose}
      />,
    );
    expect(screen.getByText(/PT-1/)).toBeInTheDocument();
    expect(screen.getByText("PDV-1")).toBeInTheDocument();
    expect(screen.getByText(/^60/)).toBeInTheDocument();
    await userEvent.click(screen.getByText("Đóng"));
    expect(onClose).toHaveBeenCalled();
  });

  it("chưa có kết quả thì đóng", () => {
    render(<GarageVoucherBalancesModal result={null} onClose={vi.fn()} />);
    expect(screen.queryByTestId("garage-voucher-balances")).toBeNull();
  });
});
