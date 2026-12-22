import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationReviewMessages } from "./ReconciliationReviewMessages";

const messages = [
  {
    level: "WARNING" as const,
    text: 'Mã dòng tiền "BNK-404" không tồn tại',
    hint: "Kiểm tra mã trên Sổ dòng tiền",
  },
  { level: "INFO" as const, text: "Gắn hóa đơn K26 7", hint: null },
];

describe("ReconciliationReviewMessages", () => {
  it("đủ: banner cảnh báo kèm gợi ý, thông tin dạng chữ", () => {
    render(<ReconciliationReviewMessages messages={messages} />);
    expect(screen.getByRole("status").textContent).toContain("BNK-404");
    expect(screen.getByText(/Gợi ý: Kiểm tra mã/)).toBeTruthy();
    expect(screen.getByText("Gắn hóa đơn K26 7")).toBeTruthy();
  });

  it("gọn: thông báo đầu, nút gợi ý và số còn lại", () => {
    render(<ReconciliationReviewMessages messages={messages} compact />);
    expect(screen.getByText(/BNK-404/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Xem gợi ý" })).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
    expect(screen.queryByText("Gắn hóa đơn K26 7")).toBeNull();
  });

  it("không có thông báo thì không hiện gì", () => {
    const { container } = render(
      <ReconciliationReviewMessages messages={[]} />,
    );
    expect(container.innerHTML).toBe("");
  });
});
