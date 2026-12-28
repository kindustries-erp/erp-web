import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";

const context = {
  caseCode: "SC-1",
  licensePlate: "30A-1",
  customerName: "Anh Minh",
  outstanding: 500,
};
const draft = createGarageVoucherDraft(context, "RECEIPT", "2026-12-01");

describe("GarageCaseVoucherForm: nhóm và lưới trong modal", () => {
  it("ba nhóm, lưới hai cột; Hình thức nằm trong Thông tin phiếu", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
      />,
    );
    const keys = Array.from(
      document.querySelectorAll("[data-section-key]"),
    ).map((el) => el.getAttribute("data-section-key"));
    expect(keys).toEqual(["info", "partner", "note"]);
    const info = screen.getByTestId("garage-voucher-section-info");
    expect(info).toHaveTextContent("Hình thức");
    expect((info.firstElementChild as HTMLElement).className).toContain(
      "md:grid-cols-2",
    );
    expect(
      screen.getByTestId("garage-voucher-section-partner"),
    ).toHaveTextContent("Bên trả");
  });

  it("slot đối tượng thay ô tên, đứng sau Bên trả", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        partnerSlot={<span>partner-picker</span>}
      />,
    );
    expect(
      screen.queryByPlaceholderText(/Bỏ trống thì lấy tên khách/),
    ).toBeNull();
    expect(
      screen
        .getByText("Bên trả")
        .compareDocumentPosition(screen.getByText("partner-picker")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
