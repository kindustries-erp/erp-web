import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import {
  GarageCaseVoucherDrawerForm,
  GarageVoucherPartySection,
  type GarageCaseVoucherDrawerFormProps,
} from "./GarageCaseVoucherDrawerForm";

const context = { caseCode: "SC-1", licensePlate: "30A-1" };
const draft = createGarageVoucherDraft(context, "RECEIPT", "2026-12-01");

const form = (props: Partial<GarageCaseVoucherDrawerFormProps> = {}) => (
  <GarageCaseVoucherDrawerForm
    context={context}
    draft={draft}
    onChange={vi.fn()}
    caseSlot={<span>case-picker</span>}
    attachmentSlot={<span>files</span>}
    {...props}
  />
);

describe("GarageCaseVoucherDrawerForm", () => {
  it("thứ tự nhóm; bốn ô chính theo Số tiền, Ngày, Hình thức, Nội dung", () => {
    render(form({ statementSlot: <span>statement</span> }));
    const keys = Array.from(
      document.querySelectorAll("[data-section-key]"),
    ).map((el) => el.getAttribute("data-section-key"));
    expect(keys).toEqual(["info", "partner", "attachments", "note"]);
    const info = screen.getByTestId("garage-voucher-section-info");
    const text = info.textContent ?? "";
    const order = [
      "Số tiền (VNĐ)",
      "Ngày thu chi",
      "Hình thức",
      "Nội dung",
      "statement",
    ].map((label) => text.indexOf(label));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(
      screen.getByTestId("garage-voucher-section-partner"),
    ).toHaveTextContent("case-picker");
  });

  it("chưa có số tiền vẫn thao tác được phần phiếu dịch vụ", () => {
    render(
      form({
        draft: { ...draft, amount: null },
        caseSlot: <button type="button">case-btn</button>,
        amountHint: "Tự cộng từ các khoản",
      }),
    );
    expect(screen.getByRole("button", { name: "case-btn" })).toBeEnabled();
    expect(screen.queryByTestId("garage-voucher-amount-first")).toBeNull();
    expect(screen.getByText("Tự cộng từ các khoản")).toBeInTheDocument();
  });

  it("nói trạng thái sau khi lưu theo loại phiếu, trừ phiếu dự kiến", () => {
    const { rerender } = render(form());
    expect(screen.getByText(/Lưu xong là ghi đã thu/)).toBeInTheDocument();
    rerender(form({ draft: { ...draft, voucherType: "PAYMENT" } }));
    expect(
      screen.getByText(/Lưu xong ở trạng thái chờ duyệt/),
    ).toBeInTheDocument();
    rerender(form({ draft: { ...draft, expected: true } }));
    expect(screen.queryByText(/Lưu xong/)).toBeNull();
  });

  it("sửa: khóa Thu/Chi và các ô nơi mở quy định; hiện lỗi API", () => {
    const onChange = vi.fn();
    render(
      form({
        onChange,
        lockType: true,
        lockedFields: ["amount"],
        submitError: "Phiếu đã khóa",
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Phiếu đã khóa");
    fireEvent.click(screen.getByRole("radio", { name: /^Chi/ }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByPlaceholderText("Nhập số tiền")).toBeDisabled();
  });
});

describe("GarageVoucherPartySection", () => {
  const party = (voucherType: "RECEIPT" | "PAYMENT") => (
    <GarageVoucherPartySection
      context={context}
      draft={{ ...draft, voucherType }}
      onChange={vi.fn()}
      partnerSlot={<span>partner-picker</span>}
      transferSlot={<span>qr-section</span>}
    />
  );

  it("Bên trả, đối tượng rồi tới QR; phiếu chi không có Bên trả", () => {
    const { rerender } = render(party("RECEIPT"));
    const box = screen.getByTestId("garage-voucher-section-transfer");
    const row = within(box).getByTestId("garage-voucher-counterparty");
    expect(row).toHaveTextContent(/Bên trả.*partner-picker/);
    expect(
      row.compareDocumentPosition(within(box).getByText("qr-section")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    rerender(party("PAYMENT"));
    expect(screen.queryByText("Bên trả")).toBeNull();
  });
});
