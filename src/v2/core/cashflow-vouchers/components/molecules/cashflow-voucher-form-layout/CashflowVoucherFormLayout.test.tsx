import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CashflowVoucherFormLayout } from "./CashflowVoucherFormLayout";
import { CashflowFormSection } from "./CashflowVoucherFormLayout.type";

const titles = {
  info: "Thông tin",
  own: "Quản lý",
  attachments: "Đính kèm",
  note: "Ghi chú",
};
const renderLayout = (
  over: Partial<Parameters<typeof CashflowVoucherFormLayout>[0]> = {},
) =>
  render(
    <CashflowVoucherFormLayout
      titles={titles}
      type={<span>thu-chi</span>}
      main={<span>bon-o</span>}
      own={<span>rieng</span>}
      attachments={<span>tep</span>}
      note={<span>ghi-chu</span>}
      {...over}
    />,
  );

describe("CashflowVoucherFormLayout", () => {
  it("các nhóm đúng thứ tự, mỗi nhóm có khóa cho thanh mục lục", () => {
    const { container } = renderLayout();
    const keys = [...container.querySelectorAll("[data-section-key]")].map(
      (el) => el.getAttribute("data-section-key"),
    );
    expect(keys).toEqual([
      CashflowFormSection.INFO,
      CashflowFormSection.OWN,
      CashflowFormSection.ATTACHMENTS,
      CashflowFormSection.NOTE,
    ]);
  });

  it("Thu/Chi đứng trước bốn ô chính, hàng phụ đứng sau", () => {
    renderLayout({ mainExtra: <span>sao-ke</span> });
    const text = screen.getByTestId("cashflow-form-section-info").textContent;
    expect(text).toBe("thu-chibon-osao-ke");
  });

  it("đổi được tiền tố data-testid", () => {
    renderLayout({ testIdPrefix: "garage-voucher-section" });
    expect(
      screen.getByTestId("garage-voucher-section-attachments"),
    ).toHaveTextContent("tep");
  });
});
