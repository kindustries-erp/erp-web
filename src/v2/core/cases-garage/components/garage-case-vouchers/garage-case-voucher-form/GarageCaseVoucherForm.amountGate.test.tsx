import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";

const context = {
  caseCode: "SC-1",
  licensePlate: "30A-1",
  customerName: "Anh Minh",
  outstanding: 500,
};
const base = createGarageVoucherDraft(context, "RECEIPT", "2026-12-01");

describe("GarageCaseVoucherForm: khóa Đối tượng và xe khi chưa nhập số tiền", () => {
  it("chưa nhập số tiền: khóa ô đối tượng, biển số và slot phiếu DV, hiện gợi ý", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={{ ...base, amount: null }}
        onChange={vi.fn()}
        showLicensePlate
        caseSlot={<button type="button">case-btn</button>}
        partnerSlot={<button type="button">partner-btn</button>}
      />,
    );
    const partner = screen.getByTestId("garage-voucher-section-partner");
    for (const box of within(partner).getAllByRole("textbox"))
      expect(box).toBeDisabled();
    expect(screen.getByRole("button", { name: "case-btn" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "partner-btn" })).toBeDisabled();
    expect(screen.getByTestId("garage-voucher-amount-first")).toHaveTextContent(
      "Nhập số tiền trước",
    );
  });

  it("đã nhập số tiền: mở khóa, không hiện gợi ý", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={{ ...base, amount: 1000 }}
        onChange={vi.fn()}
        showLicensePlate
        caseSlot={<button type="button">case-btn</button>}
      />,
    );
    const partner = screen.getByTestId("garage-voucher-section-partner");
    for (const box of within(partner).getAllByRole("textbox"))
      expect(box).toBeEnabled();
    expect(screen.getByRole("button", { name: "case-btn" })).toBeEnabled();
    expect(screen.queryByTestId("garage-voucher-amount-first")).toBeNull();
  });
});
