import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import "../../../garageCases.locale";
import { GarageCaseVoucherWarningBadge } from "./GarageCaseVoucherWarningBadge";

describe("GarageCaseVoucherWarningBadge", () => {
  it("không có mã thì không hiện gì", () => {
    const { container } = render(<GarageCaseVoucherWarningBadge codes={[]} />);
    expect(container).toBeEmptyDOMElement();
    render(<GarageCaseVoucherWarningBadge />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("nút ghi số cảnh báo; bấm thì hiện nhãn và lý do, không lan ra dòng", () => {
    const onRow = vi.fn();
    render(
      <div onClick={onRow}>
        <GarageCaseVoucherWarningBadge
          codes={["SUSPECT_VOUCHER_DUPLICATE", "SUSPECT_VOUCHER_RECEIPT_OVER"]}
        />
      </div>,
    );
    const button = screen.getByRole("button", {
      name: "Cảnh báo phiếu thu chi: 2",
    });
    fireEvent.click(button);
    expect(onRow).not.toHaveBeenCalled();
    expect(screen.getByText("Nghi trùng phiếu thu chi")).toBeInTheDocument();
    expect(screen.getByText("Phiếu thu vượt phải thu")).toBeInTheDocument();
    expect(
      screen.getByText(/cùng loại, cùng số tiền, cùng ngày/),
    ).toBeInTheDocument();
  });
});
