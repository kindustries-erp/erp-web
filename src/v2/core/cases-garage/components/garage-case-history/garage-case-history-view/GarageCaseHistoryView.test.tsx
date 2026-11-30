import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseHistory.locale";
import { GarageCaseHistoryView } from "./GarageCaseHistoryView";

const items = [
  { id: "received", action: "Tiếp nhận xe", timestamp: "01/11/2026" },
];

describe("GarageCaseHistoryView", () => {
  it("hiện mốc kèm lời giải thích nguồn", () => {
    render(<GarageCaseHistoryView items={items} />);
    const box = screen.getByTestId("garage-case-history");
    expect(box).toHaveTextContent("Tiếp nhận xe");
    expect(box).toHaveTextContent(/không phải nhật ký|not an action log/);
  });

  it("đang tải hoặc lỗi thì không hiện lịch sử thiếu mốc", () => {
    const { rerender } = render(<GarageCaseHistoryView />);
    expect(screen.queryByTestId("garage-case-history")).toBeNull();
    rerender(<GarageCaseHistoryView items={items} failed />);
    expect(screen.queryByTestId("garage-case-history")).toBeNull();
    expect(screen.getByRole("alert")).toBeTruthy();
  });
});
