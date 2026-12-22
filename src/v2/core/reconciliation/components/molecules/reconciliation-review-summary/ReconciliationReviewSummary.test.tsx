import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationReviewSummary } from "./ReconciliationReviewSummary";

describe("ReconciliationReviewSummary", () => {
  it("hiện đủ 6 thẻ tổng", () => {
    render(
      <ReconciliationReviewSummary
        counts={{
          groups: 3,
          rows: 9,
          error: 2,
          warning: 1,
          create: 4,
          link: 1,
          mismatch: 0,
          missing: 0,
          unchanged: 7,
        }}
      />,
    );
    expect(screen.getByText("Tạo mới")).toBeTruthy();
    expect(screen.getByText("Lỗi")).toBeTruthy();
    expect(screen.getByText("7")).toBeTruthy();
  });
});
