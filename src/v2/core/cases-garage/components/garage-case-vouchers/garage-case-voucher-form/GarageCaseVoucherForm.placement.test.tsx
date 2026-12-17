import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";
import {
  garageVoucherErrorSections,
  garageVoucherSectionLabelKey,
  GarageVoucherNavKey,
} from "./GarageCaseVoucherForm.nav";
import { garageVoucherSectionStates } from "./GarageCaseVoucherForm.status";

const context = { caseCode: "SC-1", licensePlate: "30A-1" };
const draft = {
  ...createGarageVoucherDraft(context, "RECEIPT", "2026-12-01"),
  amount: 100000,
};

const renderForm = (placement?: "partner" | "transfer") =>
  render(
    <GarageCaseVoucherForm
      context={context}
      draft={draft}
      onChange={vi.fn()}
      showLicensePlate
      columns={4}
      caseSlot={<span>case-picker</span>}
      partnerSlot={<span>partner-picker</span>}
      transferSlot={<span>qr-section</span>}
      partnerPlacement={placement}
    />,
  );

describe("GarageCaseVoucherForm: chỗ đặt Bên trả + Đối tượng", () => {
  it("transfer: Bên trả + Đối tượng ở đầu nhóm chuyển khoản, trước phần QR; nhóm trên còn Biển số + phiếu DV", () => {
    renderForm("transfer");
    const transfer = screen.getByTestId("garage-voucher-section-transfer");
    const row = within(transfer).getByTestId("garage-voucher-counterparty");
    expect(row).toHaveTextContent("Bên trả");
    expect(row).toHaveTextContent("partner-picker");
    expect(
      row.compareDocumentPosition(within(transfer).getByText("qr-section")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const vehicle = screen.getByTestId("garage-voucher-section-partner");
    expect(vehicle).toHaveTextContent("Biển số");
    expect(vehicle).toHaveTextContent("case-picker");
    expect(vehicle).not.toHaveTextContent("Bên trả");
    expect(vehicle).not.toHaveTextContent("partner-picker");
    expect(screen.getAllByText("Xe và phiếu dịch vụ").length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByText("Đối tượng & chuyển khoản").length,
    ).toBeGreaterThan(0);
  });

  it("mặc định giữ như cũ: đối tượng ở nhóm Đối tượng và xe", () => {
    renderForm();
    const partner = screen.getByTestId("garage-voucher-section-partner");
    expect(partner).toHaveTextContent("partner-picker");
    expect(screen.queryByTestId("garage-voucher-counterparty")).toBeNull();
    expect(screen.getAllByText("Đối tượng và xe").length).toBeGreaterThan(0);
  });

  it("nhãn, lỗi và trạng thái mục lục theo chỗ đặt", () => {
    expect(
      garageVoucherSectionLabelKey(GarageVoucherNavKey.PARTNER, "transfer"),
    ).toBe("vehicle");
    expect(
      garageVoucherSectionLabelKey(GarageVoucherNavKey.TRANSFER, "transfer"),
    ).toBe("partnerTransfer");
    expect(garageVoucherSectionLabelKey(GarageVoucherNavKey.PARTNER)).toBe(
      "partner",
    );
    const errors = { partnerName: "MAX_LENGTH" } as never;
    expect(garageVoucherErrorSections(errors, "transfer")).toEqual([
      GarageVoucherNavKey.TRANSFER,
    ]);
    expect(garageVoucherErrorSections(errors)).toEqual([
      GarageVoucherNavKey.PARTNER,
    ]);
    const named = { ...draft, partnerName: "Anh Minh", licensePlate: "" };
    const states = (placement?: "partner" | "transfer") =>
      garageVoucherSectionStates({
        draft: named,
        errors: {},
        partnerPlacement: placement,
      })[GarageVoucherNavKey.PARTNER].status;
    expect(states("transfer")).toBe("empty");
    expect(states()).toBe("complete");
  });
});
