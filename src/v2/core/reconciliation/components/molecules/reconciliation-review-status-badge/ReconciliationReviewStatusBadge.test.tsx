import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationReviewStatusBadge } from "./ReconciliationReviewStatusBadge";

describe("ReconciliationReviewStatusBadge", () => {
  it("hiện nhãn theo trạng thái", () => {
    render(<ReconciliationReviewStatusBadge status="WARNING" />);
    expect(screen.getByText("Cảnh báo")).toBeTruthy();
  });

  it("gỡ chứng từ đã gắn thì không ghi là gắn; cảnh báo vẫn ưu tiên", () => {
    const { rerender } = render(
      <ReconciliationReviewStatusBadge status="LINK" relink="LINK_REMOVE" />,
    );
    expect(screen.getByText("Gỡ chứng từ")).toBeTruthy();
    rerender(
      <ReconciliationReviewStatusBadge status="WARNING" relink="LINK_REMOVE" />,
    );
    expect(screen.getByText("Cảnh báo")).toBeTruthy();
  });
});
