import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2OverviewCard } from "./V2OverviewCard";

describe("V2OverviewCard", () => {
  it("render nội dung và có class shadow-[var(--card-shadow)] chuẩn V2", () => {
    render(
      <V2OverviewCard data-testid="ov-card">
        <span>Nội dung card</span>
      </V2OverviewCard>,
    );
    const card = screen.getByTestId("ov-card");
    expect(card.className).toContain("[box-shadow:var(--panel-shadow)]");
    expect(screen.getByText("Nội dung card")).toBeTruthy();
  });
});
