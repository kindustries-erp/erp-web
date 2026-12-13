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

  it("chế độ compact đưa Trạng thái lên đầu và ẩn các field trùng Thông tin phiếu", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({ internalNotes: "Ghi chú ERP" })}
        compact
      />,
    );
    const text = container.textContent ?? "";
    expect(text.indexOf("Trạng thái")).toBeGreaterThanOrEqual(0);
    expect(text.indexOf("Trạng thái")).toBeLessThan(
      text.indexOf("Số chứng từ"),
    );
    expect(container).toHaveTextContent("MAIN");
    expect(container).toHaveTextContent("PDV2611-0001");
    expect(container).toHaveTextContent("Ghi chú ERP");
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

  it("hideVehicle: ẩn thông tin xe, hiện Cố vấn dịch vụ và Chẩn đoán", () => {
    const { container } = render(
      <GarageCaseGeneralInfo
        record={caseItem({
          advisorName: "Anh Tư",
          diagnosis: "Hao nước làm mát",
        })}
        hideVehicle
      />,
    );
    expect(container).toHaveTextContent("Anh Tư");
    expect(container).toHaveTextContent("Hao nước làm mát");
    expect(container).not.toHaveTextContent("Toyota");
    expect(container).not.toHaveTextContent("51A-123.45");
  });
});
