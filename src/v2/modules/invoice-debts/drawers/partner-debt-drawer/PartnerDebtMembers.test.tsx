import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PartnerDebtMembers } from "./PartnerDebtMembers";

describe("PartnerDebtMembers", () => {
  it("lists every merged partner with its own balances", () => {
    render(
      <PartnerDebtMembers
        members={[
          {
            id: "0101",
            taxCode: "0101",
            partnerName: "Công ty A",
            ledgerBalance: 1_800_000,
            balanceAmount: 500_000,
          },
          {
            id: "PARTNER:p-2",
            taxCode: null,
            partnerName: "Anh A",
            ledgerBalance: 200_000,
            balanceAmount: 0,
          },
        ]}
      />,
    );
    expect(screen.getByTestId("partner-debt-members")).toBeInTheDocument();
    expect(screen.getByText("Công ty A")).toBeInTheDocument();
    expect(screen.getByText("Anh A")).toBeInTheDocument();
    expect(screen.getByText(/^1[.,]800/)).toBeInTheDocument();
  });
});
