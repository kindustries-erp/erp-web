import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceLinkedPane } from "./InvoiceLinkedPane";

describe("InvoiceLinkedPane", () => {
  it("mỗi lần hiện một phần, bấm nút thì báo phần được chọn", () => {
    const onViewChange = vi.fn();
    render(
      <InvoiceLinkedPane
        view="diagram"
        onViewChange={onViewChange}
        diagram={<p>sơ đồ</p>}
        netoffTab={{ content: <p>cấn</p>, links: <p>gắn</p>, linksCount: 3 }}
      />,
    );
    expect(screen.getByText("sơ đồ")).toBeInTheDocument();
    expect(screen.queryByText("cấn")).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /Liên kết tra cứu.*3/ }));
    expect(onViewChange).toHaveBeenCalledWith("links");
  });

  it("không có quyền cấn trừ thì về sơ đồ và bỏ hàng nút", () => {
    render(
      <InvoiceLinkedPane
        view="netoff"
        onViewChange={vi.fn()}
        diagram={<p>sơ đồ</p>}
      />,
    );
    expect(screen.getByText("sơ đồ")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).toBeNull();
  });
});
