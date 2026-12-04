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

describe("GarageCaseVoucherForm: nhóm DrawerSection và slot", () => {
  it("chia nhóm DrawerSection: ô nằm đúng nhóm; nhóm phiếu DV và QR chỉ hiện khi có slot", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        showLicensePlate
      />,
    );
    for (const title of [
      "Thông tin phiếu",
      "Đối tượng và xe",
      "Thanh toán",
      "Ghi chú",
    ])
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    expect(screen.queryByText("Phiếu dịch vụ")).toBeNull();
    expect(screen.queryByText("Chuyển khoản & QR")).toBeNull();
    const partner = screen.getByTestId("garage-voucher-section-partner");
    expect(partner).toHaveTextContent("Bên trả");
    expect(partner).toHaveTextContent("Biển số");
    expect(
      screen.getByTestId("garage-voucher-section-payment"),
    ).toHaveTextContent("Hình thức");
    expect(screen.getByTestId("garage-voucher-section-info")).toHaveTextContent(
      "Số tiền",
    );
  });

  it("slot phiếu DV, đối tượng và QR: thay ô tên đối tượng, thêm nhóm Chuyển khoản & QR", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        caseSlot={<span>case-picker</span>}
        partnerSlot={<span>partner-picker</span>}
        paymentSlot={<span>qr-section</span>}
      />,
    );
    expect(screen.getByTestId("garage-voucher-section-case")).toHaveTextContent(
      "case-picker",
    );
    expect(
      screen.getByTestId("garage-voucher-section-partner"),
    ).toHaveTextContent("partner-picker");
    expect(
      screen.queryByPlaceholderText(/Bỏ trống thì lấy tên khách/),
    ).toBeNull();
    expect(
      screen.getByTestId("garage-voucher-section-transfer"),
    ).toHaveTextContent("qr-section");
  });
});
