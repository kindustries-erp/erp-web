import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationReviewStatusBadge } from "./ReconciliationReviewStatusBadge";

describe("ReconciliationReviewStatusBadge", () => {
  it("hiện nhãn theo trạng thái", () => {
    render(<ReconciliationReviewStatusBadge status="WARNING" />);
    expect(screen.getByText("Cảnh báo")).toBeTruthy();
  });
});
