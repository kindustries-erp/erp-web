import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReconciliationSessions } from "./ReconciliationSessions";

describe("ReconciliationSessions", () => {
  it("bấm Làm tiếp mở đúng phiên", () => {
    const onOpen = vi.fn();
    render(
      <ReconciliationSessions
        isError={false}
        onRetry={vi.fn()}
        items={[
          {
            id: "a",
            title: "Tháng 07/2026",
            filled: 5,
            savedAt: "2027-01-01T02:00:00Z",
            onOpen,
          },
        ]}
      />,
    );
    expect(screen.getByText(/^5 hàng đã điền/)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Làm tiếp: Tháng 07/2026" }),
    );
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("lỗi thì cho thử lại", () => {
    const onRetry = vi.fn();
    render(<ReconciliationSessions isError onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
