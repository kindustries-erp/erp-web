import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { mockViewport } from "@/v2/shared/components/organisms/v2-standard-table/mocks/V2StandardTable.fixture";
import "../../../financialStatements.locale";
import { TrialBalanceTable } from "./TrialBalanceTable";

const amounts = (debit: number, credit: number) => ({
  openingDebit: 0,
  openingCredit: 0,
  debit,
  credit,
  closingDebit: debit,
  closingCredit: credit,
});

describe("TrialBalanceTable", () => {
  it("hiện TK gốc, bấm để mở TK con, có dòng tổng cộng", () => {
    mockViewport(false);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <TrialBalanceTable
          data={{
            dateFrom: "2026-01-01",
            dateTo: "2026-12-31",
            balanced: true,
            notes: [],
            totals: amounts(500, 500),
            lines: [
              {
                accountCode: "1111",
                accountName: "Tiền mặt",
                accountType: "ASSET",
                ...amounts(500, 0),
                children: [
                  {
                    accountId: "c1",
                    accountCode: "1111021",
                    accountName: "Tiền mặt ĐT",
                    ...amounts(500, 0),
                  },
                ],
              },
              {
                accountCode: "131",
                accountName: "Phải thu",
                accountType: "ASSET",
                ...amounts(0, 500),
                children: [],
              },
            ],
          }}
        />
      </QueryClientProvider>,
    );
    expect(screen.queryByTestId("tb-child-1111021")).toBeNull();
    expect(
      screen.getAllByRole("button", { name: /Mở rộng dòng/i }),
    ).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /Mở rộng dòng/i }));
    expect(screen.getByTestId("tb-child-1111021")).toBeTruthy();
    expect(screen.getByText("Tiền mặt ĐT")).toBeTruthy();
    expect(screen.getByTestId("tb-row-131")).toBeTruthy();
    expect(screen.getAllByText("500").length).toBeGreaterThan(0);
    expect(screen.getByText("Tổng cộng")).toBeTruthy();
  });
});
