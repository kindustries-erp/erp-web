import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2ForbiddenState } from "./V2ForbiddenState";

describe("V2ForbiddenState", () => {
  it("hiển thị mã 403, tiêu đề và mô tả mặc định với role=alert", () => {
    render(<V2ForbiddenState />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(screen.getByText("403")).toBeInTheDocument();
    expect(
      screen.getByText("Bạn không có quyền truy cập trang này"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Liên hệ quản trị viên để được cấp quyền."),
    ).toBeInTheDocument();
  });

  it("hiển thị và gọi onGoHome khi bấm nút quay lại", () => {
    const onGoHome = vi.fn();
    render(
      <V2ForbiddenState
        title="Khu vực giới hạn"
        actionLabel="Về trang chủ"
        onGoHome={onGoHome}
      />,
    );

    const btn = screen.getByRole("button", { name: "Về trang chủ" });
    fireEvent.click(btn);
    expect(onGoHome).toHaveBeenCalledTimes(1);
  });

  it("ẩn nút hành động khi không truyền onGoHome", () => {
    render(<V2ForbiddenState onGoHome={null} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
