import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherDrawerForm } from "./GarageCaseVoucherDrawerForm";

const context = { caseCode: "" };
const draft = createGarageVoucherDraft(context, "PAYMENT", "2026-12-20");

describe("GarageCaseVoucherDrawerForm: phiếu dự kiến", () => {
  it("không cho tạo phiếu dự thì không có công tắc", () => {
    render(
      <GarageCaseVoucherDrawerForm
        caseSlot={null}
        attachmentSlot={null}
        context={context}
        draft={draft}
        onChange={vi.fn()}
      />,
    );
    expect(screen.queryByRole("switch", { name: /Phiếu dự kiến/ })).toBeNull();
  });

  it("bật công tắc thì nháp có expected; ô ngày nhắc là ngày dự kiến", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <GarageCaseVoucherDrawerForm
        caseSlot={null}
        attachmentSlot={null}
        context={context}
        draft={draft}
        onChange={onChange}
        allowExpected
      />,
    );
    fireEvent.click(screen.getByRole("switch", { name: /Phiếu dự kiến/ }));
    const next = onChange.mock.lastCall?.[0];
    expect(next).toMatchObject({ voucherType: "PAYMENT", expected: true });
    rerender(
      <GarageCaseVoucherDrawerForm
        caseSlot={null}
        attachmentSlot={null}
        context={context}
        draft={next}
        onChange={onChange}
        allowExpected
      />,
    );
    expect(screen.getByText("Ngày dự kiến thu/chi")).toBeInTheDocument();
  });

  it("công tắc nằm cùng hàng với radio Thu/Chi, mô tả chỉ qua icon chấm than", () => {
    render(
      <GarageCaseVoucherDrawerForm
        caseSlot={null}
        attachmentSlot={null}
        context={context}
        draft={draft}
        onChange={vi.fn()}
        allowExpected
      />,
    );
    const radios = screen.getByRole("radiogroup", { name: "Loại phiếu" });
    const toggle = screen.getByTestId("garage-voucher-expected");
    expect(radios.parentElement).toBe(toggle.parentElement);
    expect(screen.getAllByText("Phiếu dự kiến")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Giải thích phiếu dự kiến" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/chưa trừ công nợ/)).toBeNull();
  });
});
