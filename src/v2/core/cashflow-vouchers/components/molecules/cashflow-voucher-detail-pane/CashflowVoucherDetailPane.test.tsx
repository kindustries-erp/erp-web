import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CashflowVoucherDetailPane } from "./CashflowVoucherDetailPane";

const tabs = [
  { key: "a", label: "Cấn trừ", content: <p>nội dung A</p> },
  { key: "b", label: "Đính kèm", badgeCount: 2, content: <p>nội dung B</p> },
];

describe("CashflowVoucherDetailPane", () => {
  it("thông tin luôn hiện, chỉ mở nội dung của tab con đang chọn", () => {
    const onTabChange = vi.fn();
    render(
      <CashflowVoucherDetailPane
        info={<p>thông tin chung</p>}
        tabs={tabs}
        activeKey="b"
        onTabChange={onTabChange}
      />,
    );
    expect(screen.getByText("thông tin chung")).toBeInTheDocument();
    expect(screen.getByText("nội dung B")).toBeInTheDocument();
    expect(screen.queryByText("nội dung A")).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /Cấn trừ/ }));
    expect(onTabChange).toHaveBeenCalledWith("a");
  });

  it("khóa lạ thì mở tab đầu", () => {
    render(
      <CashflowVoucherDetailPane
        info={null}
        tabs={tabs}
        activeKey="khong-co"
        onTabChange={vi.fn()}
      />,
    );
    expect(screen.getByText("nội dung A")).toBeInTheDocument();
  });
});
