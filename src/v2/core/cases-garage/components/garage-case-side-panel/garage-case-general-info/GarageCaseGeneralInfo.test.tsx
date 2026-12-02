import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import "../garageCaseSidePanel.locale";
import { caseItem } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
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
});
