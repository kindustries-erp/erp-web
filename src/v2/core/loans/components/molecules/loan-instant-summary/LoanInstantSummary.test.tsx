import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoanInstantSummary } from "./LoanInstantSummary";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

describe("LoanInstantSummary", () => {
  it("renders monthly estimate sentence and principal/interest ratio bar", () => {
    render(
      <LoanInstantSummary
        monthlyAverage={15_000_000}
        firstMonthDue={16_200_000}
        totalPrincipal={300_000_000}
        totalInterest={60_000_000}
        totalRepayment={360_000_000}
      />,
    );

    expect(screen.getByTestId("loan-instant-summary")).toBeInTheDocument();
    expect(
      screen.getByText(/Mỗi tháng bạn cần trả khoảng/i),
    ).toBeInTheDocument();
    expect(screen.getByText("83%")).toBeInTheDocument();
    expect(screen.getByText("17%")).toBeInTheDocument();
  });

  it("returns null when totalRepayment is zero or negative", () => {
    const { container } = render(
      <LoanInstantSummary
        monthlyAverage={0}
        firstMonthDue={0}
        totalPrincipal={0}
        totalInterest={0}
        totalRepayment={0}
      />,
    );

    expect(container.firstChild).toBeNull();
  });
});
