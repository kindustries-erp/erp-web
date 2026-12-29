import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WorkflowHeaderTitle } from "./WorkflowHeaderTitle";

describe("WorkflowHeaderTitle", () => {
  it("không có hành động: chỉ là chữ, không có liên kết", () => {
    render(<WorkflowHeaderTitle title="Kế toán" />);
    expect(screen.getByText("Kế toán")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("có hành động: bấm thường mở trang trong ứng dụng, không nổi lên sơ đồ; Ctrl + bấm để trình duyệt xử lý", () => {
    const onActivate = vi.fn();
    const onCanvas = vi.fn();
    render(
      <div onClick={onCanvas}>
        <WorkflowHeaderTitle
          title="Kế toán"
          action={{
            href: "/workflow?group=accounting",
            onActivate,
            label: "Xem quy trình Kế toán",
          }}
        />
      </div>,
    );
    const link = screen.getByRole("link", { name: "Xem quy trình Kế toán" });
    expect(link).toHaveAttribute("href", "/workflow?group=accounting");
    expect(fireEvent.click(link)).toBe(false);
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(onCanvas).not.toHaveBeenCalled();
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });
});
