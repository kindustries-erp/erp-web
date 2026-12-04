import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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

describe("GarageCaseVoucherForm", () => {
  it("chọn Chi thì bỏ số tiền và đối tượng điền sẵn; ẩn bên trả", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("radio", { name: /Bảo hiểm/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /^Chi/ }));
    const next = onChange.mock.lastCall?.[0];
    expect(next).toMatchObject({
      voucherType: "PAYMENT",
      amount: null,
      partnerName: "",
    });

    rerender(
      <GarageCaseVoucherForm
        context={context}
        draft={next}
        onChange={onChange}
      />,
    );
    expect(
      screen.queryByRole("radio", { name: /Bảo hiểm/ }),
    ).not.toBeInTheDocument();
  });

  it("gõ ghi chú, đổi bên trả sang bảo hiểm thì nội dung đổi theo", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
      target: { value: "Khách trả đợt 1" },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      ...draft,
      note: "Khách trả đợt 1",
    });
    expect(screen.getByText("1. KH thanh toán")).toBeInTheDocument();
    expect(screen.getByText("Chuyển khoản")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Bảo hiểm/ }));
    expect(onChange).toHaveBeenLastCalledWith({
      ...draft,
      payerType: "BH",
      paymentContent: "3. BH thanh toán",
    });
  });

  it("hiện lỗi theo mã, lỗi API và ghi chú trạng thái", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        errors={{ amount: "positive" }}
        submitError="Phiếu dịch vụ đã khóa"
      />,
    );
    expect(screen.getByText("Số tiền phải lớn hơn 0")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Phiếu dịch vụ đã khóa",
    );
    expect(
      screen.getByText(/Phiếu thu ghi là đã thu ngay/),
    ).toBeInTheDocument();
  });

  it("đang lưu thì khóa ô nhập và lựa chọn, không phát thay đổi", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={onChange}
        disabled
      />,
    );
    expect(
      screen.getByPlaceholderText("Lý do, chứng từ kèm theo"),
    ).toBeDisabled();
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toBeDisabled();
    }
  });

  it("chế độ sửa khóa Thu/Chi; ngoài phiếu DV hiện biển số và ô chọn phiếu", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={{ ...draft, paymentContent: "Nội dung cũ V1" }}
        onChange={onChange}
        lockType
        showLicensePlate
        caseSlot={<div data-testid="case-slot" />}
      />,
    );
    expect(screen.getByTestId("case-slot")).toBeInTheDocument();
    expect(
      screen.getByText("Không đổi được loại phiếu sau khi tạo"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /^Chi/ }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(
      screen.getByPlaceholderText("Biển số xe (không bắt buộc)"),
      {
        target: { value: "51A-999" },
      },
    );
    expect(onChange.mock.lastCall?.[0]).toMatchObject({
      licensePlate: "51A-999",
    });
  });
});
