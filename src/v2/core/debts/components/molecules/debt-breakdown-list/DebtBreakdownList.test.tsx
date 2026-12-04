import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import type { DebtGroupBreakdownRow } from "../../../domain/types/debtGroup.types";
import { DebtBreakdownList } from "./DebtBreakdownList";

const row = (over: Partial<DebtGroupBreakdownRow>): DebtGroupBreakdownRow => ({
  ...debtAmountsFixture,
  groupBy: "party",
  groupKey: "CUSTOMER|KH1",
  groupLabel: "Anh A",
  partyType: "CUSTOMER",
  ...over,
});

describe("DebtBreakdownList", () => {
  it("theo đối tượng: tên, loại bên, còn nợ / phát sinh", () => {
    render(
      <DebtBreakdownList
        title="Liên quan"
        rows={[
          row({}),
          row({
            groupKey: "INSURER|BH1",
            groupLabel: "Bảo hiểm X",
            partyType: "INSURER",
          }),
        ]}
      />,
    );
    const list = screen.getByTestId("debt-breakdown-list");
    expect(list).toHaveTextContent("Anh A");
    expect(list).toHaveTextContent("Khách hàng");
    expect(list).toHaveTextContent("Bảo hiểm X");
    expect(list).toHaveTextContent("8.500.000 đ");
    expect(list).toHaveTextContent("/ 12.500.000 đ");
  });

  it("theo xe không biển số hiện nhãn thay thế; rỗng thì báo", () => {
    const { rerender } = render(
      <DebtBreakdownList
        title="X"
        rows={[row({ groupBy: "vehicle", groupKey: "case:1", groupLabel: "" })]}
      />,
    );
    expect(screen.getByText("Không biển số")).toBeInTheDocument();
    rerender(<DebtBreakdownList title="X" rows={[]} />);
    expect(screen.getByText("Không có công nợ")).toBeInTheDocument();
  });
});
