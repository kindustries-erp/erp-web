import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GarageDebtsKpiGrid } from "./GarageDebtsKpiGrid";
import type { GarageDebtsAnalyticsSummary } from "@/modules/garage/api/garageDebtsAnalyticsApi";

const base: GarageDebtsAnalyticsSummary = {
  totalReceivable: 1000,
  paidReceivable: 700,
  remainingReceivable: 350,
  totalPayable: 500,
  paidPayable: 200,
  remainingPayable: 310,
  netBalance: 40,
  collectionRate: 70,
  paymentRate: 40,
};

describe("GarageDebtsKpiGrid", () => {
  it("hiện ghi chú thu dư và trả dư khi có phiếu dư", () => {
    render(
      <GarageDebtsKpiGrid
        summary={{
          ...base,
          overCollected: 50,
          overCollectedCount: 2,
          overPaid: 10,
          overPaidCount: 1,
        }}
      />,
    );
    expect(screen.getByTestId("garage-debts-over-collected")).toBeTruthy();
    expect(screen.getByTestId("garage-debts-over-paid")).toBeTruthy();
  });

  it("không có phiếu dư (hoặc API cũ chưa trả trường) thì không hiện ghi chú", () => {
    render(<GarageDebtsKpiGrid summary={{ ...base, overCollectedCount: 0 }} />);
    expect(screen.queryByTestId("garage-debts-over-collected")).toBeNull();
    expect(screen.queryByTestId("garage-debts-over-paid")).toBeNull();
  });
});
