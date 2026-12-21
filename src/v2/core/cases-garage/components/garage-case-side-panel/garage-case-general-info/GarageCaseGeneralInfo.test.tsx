import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import "../garageCaseSidePanel.locale";
import { caseItem } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { createEmptyGarageCaseHeaderDraft } from "../../garage-case-entry/garageCaseEntryHeader.helper";
import { GarageCaseGeneralInfo } from "./GarageCaseGeneralInfo";

describe("GarageCaseGeneralInfo", () => {
  it("hiện số chứng từ, khách kèm tài khoản, xe, ghi chú; không có ô nhập", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({ internalNotes: "Hẹn giao thứ sáu" })}
      />,
    );
    expect(container).toHaveTextContent("PDV2611-0001");
    expect(container).toHaveTextContent("Công ty A");
    expect(container).toHaveTextContent("MAIN");
    expect(container).toHaveTextContent("Toyota");
    expect(container).toHaveTextContent("01/11/2026");
    expect(container).toHaveTextContent("Hẹn giao thứ sáu");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("ghi chú sửa chữa: xem thì hiện ngay dưới Ghi chú; sửa thì dùng ô truyền vào; form tạo (chỉ có ô ghi chú nội bộ) thì ẩn", () => {
    const record = caseItem({
      internalNotes: "Nội bộ",
      completionNote: "Lần sau thay má phanh",
    });
    const { container, rerender } = render(
      <GarageCaseGeneralInfo record={record} />,
    );
    const text = container.textContent ?? "";
    expect(text).toContain("Ghi chú sửa chữa");
    expect(text).toContain("Lần sau thay má phanh");
    expect(text.indexOf("Nội bộ")).toBeLessThan(
      text.indexOf("Ghi chú sửa chữa"),
    );
    rerender(
      <GarageCaseGeneralInfo
        record={record}
        editing
        notesField={<textarea aria-label="notes" />}
        completionNoteField={<textarea aria-label="completion" />}
      />,
    );
    expect(screen.getByLabelText("completion")).toBeTruthy();
    rerender(
      <GarageCaseGeneralInfo
        record={record}
        editing
        notesField={<textarea aria-label="notes" />}
      />,
    );
    expect(container).not.toHaveTextContent("Ghi chú sửa chữa");
  });

  it("luôn có dòng Chi nhánh ngay dưới Số chứng từ: xem thì hiện tên, trống thì gạch ngang, form tạo thì dùng ô chọn", () => {
    const { container, rerender } = render(
      <GarageCaseGeneralInfo record={caseItem({ branchName: "Phổ Quang" })} />,
    );
    const text = container.textContent ?? "";
    expect(text).toContain("Chi nhánhPhổ Quang");
    expect(text.indexOf("Số chứng từ")).toBeLessThan(text.indexOf("Chi nhánh"));
    expect(text.indexOf("Chi nhánh")).toBeLessThan(text.indexOf("Trạng thái"));
    rerender(<GarageCaseGeneralInfo record={caseItem({ branchName: null })} />);
    expect(container).toHaveTextContent("Chi nhánh—");
    rerender(
      <GarageCaseGeneralInfo
        record={caseItem({ branchName: "Phổ Quang" })}
        branchField={<p>o-chi-nhanh</p>}
      />,
    );
    expect(container).toHaveTextContent("o-chi-nhanh");
    expect(container).not.toHaveTextContent("Phổ Quang");
  });

  it("receptionSlot: dòng Phiếu tiếp nhận nằm giữa Số chứng từ và Trạng thái; không truyền thì không có dòng", () => {
    const { container, rerender } = render(
      <GarageCaseGeneralInfo record={caseItem()} receptionSlot="TN-1" />,
    );
    const text = container.textContent ?? "";
    expect(text).toContain("TN-1");
    expect(text.indexOf("Số chứng từ")).toBeLessThan(
      text.indexOf("Phiếu tiếp nhận"),
    );
    expect(text.indexOf("Phiếu tiếp nhận")).toBeLessThan(
      text.indexOf("Trạng thái"),
    );
    rerender(<GarageCaseGeneralInfo record={caseItem()} />);
    expect(container).not.toHaveTextContent("Phiếu tiếp nhận");
  });

  it("chế độ sửa thay dòng ghi chú bằng ô được truyền vào", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({ internalNotes: "Ghi chú đang lưu" })}
        notesField={<p>o-ghi-chu</p>}
      />,
    );
    expect(container).toHaveTextContent("o-ghi-chu");
    expect(container).not.toHaveTextContent("Ghi chú đang lưu");
  });

  it("ẩn tên trên phiếu khi trùng khách, ẩn nguồn gốc khi KGara không có", () => {
    const { container, rerender } = render(
      <GarageCaseGeneralInfo
        record={caseItem({ voucherCustomerName: "Công ty A" })}
      />,
    );
    expect(container).not.toHaveTextContent(/Tên trên phiếu|Name on voucher/);
    expect(container).not.toHaveTextContent(/KGara/);
    rerender(
      <GarageCaseGeneralInfo
        record={caseItem({
          voucherCustomerName: "Anh B",
          customerSourceName: "Khách vãng lai",
          customerSourceCode: "VL",
        })}
      />,
    );
    expect(container).toHaveTextContent("Anh B");
    expect(container).toHaveTextContent("Khách vãng lai");
    expect(container).toHaveTextContent("VL");
  });

  it("chế độ compact đưa Số chứng từ lên trước Trạng thái và ẩn các field trùng Thông tin phiếu", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({ internalNotes: "Ghi chú" })}
        compact
      />,
    );
    const text = container.textContent ?? "";
    expect(text.indexOf("Số chứng từ")).toBeGreaterThanOrEqual(0);
    expect(text.indexOf("Số chứng từ")).toBeLessThan(
      text.indexOf("Trạng thái"),
    );
    expect(container).toHaveTextContent("MAIN");
    expect(container).toHaveTextContent("PDV2611-0001");
    expect(container).toHaveTextContent("Ghi chú");
    expect(container).not.toHaveTextContent("Toyota");
    expect(container).not.toHaveTextContent("Công ty A");
  });

  it("truyền headerEdit: cho sửa Hãng xe, Dòng xe, Số khung, Năm sản xuất", () => {
    const onChange = vi.fn();
    const draft = createEmptyGarageCaseHeaderDraft({
      vehicleBrandName: "Toyota",
      vehicleModelName: "Vios",
      chassisNumber: "RL4",
      manufactureYear: "2022",
    });
    render(
      <GarageCaseGeneralInfo
        record={caseItem()}
        headerEdit={{ origin: "NATIVE", draft, onChange }}
      />,
    );
    fireEvent.change(screen.getByLabelText("Hãng xe"), {
      target: { value: "Mazda" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ vehicleBrandName: "Mazda" }),
    );
    expect(screen.getByLabelText("Dòng xe")).toBeTruthy();
    expect(screen.getByLabelText("Số khung")).toBeTruthy();
    expect(screen.getByLabelText(/Năm (SX|sản xuất)/)).toBeTruthy();
  });

  it("hideVehicle: ẩn thông tin xe, hiện Cố vấn dịch vụ", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({
          advisorName: "Anh Tư",
        })}
        hideVehicle
      />,
    );
    expect(container).toHaveTextContent("Anh Tư");
    expect(container).not.toHaveTextContent("Toyota");
    expect(container).not.toHaveTextContent("51A-123.45");
  });

  it("chế độ sửa: các field có chiều rộng đồng nhất và ghi chú không có chữ ERP", () => {
    const draft = createEmptyGarageCaseHeaderDraft({ advisorName: "Lan" });
    render(
      <GarageCaseGeneralInfo
        record={caseItem({ internalNotes: "Nội dung ghi chú" })}
        editing
        headerEdit={{ origin: "NATIVE", draft, onChange: vi.fn() }}
      />,
    );
    expect(screen.getByText("Ghi chú")).toBeTruthy();
    expect(screen.queryByText("Ghi chú ERP")).toBeNull();
    const advisorInput = screen.getByLabelText("Cố vấn dịch vụ");
    expect(advisorInput.closest(".sm\\:w-52")).toBeTruthy();
  });
});
