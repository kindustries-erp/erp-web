import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";

const context = { caseCode: "" };
const draft = createGarageVoucherDraft(context, "PAYMENT", "2026-12-20");

describe("GarageCaseVoucherForm: phiếu dự kiến", () => {
  it("không cho tạo phiếu dự thì không có công tắc", () => {
    render(
      <GarageCaseVoucherForm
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
      <GarageCaseVoucherForm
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
      <GarageCaseVoucherForm
        context={context}
        draft={next}
        onChange={onChange}
        allowExpected
      />,
    );
    expect(screen.getByText("Ngày dự kiến thu/chi")).toBeInTheDocument();
  });
});
