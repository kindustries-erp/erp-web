import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@/v2/core/cases-garage";
import "@/v2/core/cashflow-vouchers";
import { createGarageVoucherDraft } from "@/v2/core/cases-garage";
import { GarageCashflowPartnerField } from "./GarageCashflowPartnerField";

const partner = {
  id: "p1",
  name: "Bảo hiểm PVI",
  payerType: "BH",
  bankBin: "970436",
  bankCode: "VCB",
  accountNumber: "0123456789",
  accountName: "PVI",
  useCount: 4,
  lastUsedAt: null,
};
vi.mock("../../api/queries/useGarageCashflowPartnerSuggestions", () => ({
  useGarageCashflowPartnerSuggestions: () => ({
    partners: [partner],
    loading: false,
  }),
}));

const pick = () => {
  fireEvent.focus(screen.getByRole("combobox"));
  fireEvent.click(screen.getByText("Bảo hiểm PVI"));
};

describe("GarageCashflowPartnerField", () => {
  it("phiếu chi: chọn gợi ý điền tên và tài khoản nhận", () => {
    const onDraftChange = vi.fn();
    const onQrChange = vi.fn();
    render(
      <GarageCashflowPartnerField
        draft={createGarageVoucherDraft({ caseCode: "" }, "PAYMENT")}
        onDraftChange={onDraftChange}
        onQrChange={onQrChange}
      />,
    );
    pick();
    expect(onDraftChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ partnerName: "Bảo hiểm PVI", payerType: "KH" }),
    );
    expect(onQrChange).toHaveBeenCalledWith(
      expect.objectContaining({
        qrCompanyAccountId: null,
        qrBankBin: "970436",
        qrAccountNumber: "0123456789",
      }),
    );
  });

  it("phiếu thu: chọn gợi ý đổi bên trả, không đụng QR", () => {
    const onDraftChange = vi.fn();
    const onQrChange = vi.fn();
    render(
      <GarageCashflowPartnerField
        draft={createGarageVoucherDraft({ caseCode: "" }, "RECEIPT")}
        onDraftChange={onDraftChange}
        onQrChange={onQrChange}
        errors={{ partnerName: "tooLong" }}
      />,
    );
    pick();
    expect(onDraftChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ partnerName: "Bảo hiểm PVI", payerType: "BH" }),
    );
    expect(onQrChange).not.toHaveBeenCalled();
  });
});
