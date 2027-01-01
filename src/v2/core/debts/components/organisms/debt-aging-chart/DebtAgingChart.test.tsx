import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { DebtAgingChart } from "./DebtAgingChart";

type ChartProps = {
  data: { datasets: { label: string; data: number[] }[] };
  options: { onClick?: (event: object, elements: object[]) => void };
};
const charts = vi.hoisted(() => [] as ChartProps[]);
vi.mock("react-chartjs-2", () => ({
  Chart: (props: ChartProps) => {
    charts.push(props);
    return <div data-testid="bars" />;
  },
  Line: () => null,
  Bar: () => null,
  Doughnut: () => null,
}));
const pair = (receivable: number, payable: number) => ({
  receivable,
  payable,
  net: receivable - payable,
});

describe("DebtAgingChart", () => {
  beforeEach(() => {
    charts.length = 0;
  });

  it("hai cột mỗi mốc theo đúng thứ tự tuổi nợ, không bấm được", () => {
    render(
      <DebtAgingChart
        timeHorizons={{
          nextWeekDue: pair(1, 10),
          nextMonthDue: pair(2, 20),
          overdue31To60: pair(3, 30),
          overdue61To90: pair(4, 40),
          criticalOverdue90Plus: pair(5, 50),
        }}
      >
        thẻ mốc
      </DebtAgingChart>,
    );
    const [receivable, payable] = charts[0].data.datasets;
    expect([receivable.label, receivable.data]).toEqual([
      "Phải thu",
      [1, 2, 3, 4, 5],
    ]);
    expect(payable.data).toEqual([10, 20, 30, 40, 50]);
    expect(screen.getByText("thẻ mốc")).toBeInTheDocument();
  });

  it("đang tải thì chưa vẽ", () => {
    render(<DebtAgingChart loading />);
    expect(screen.queryByTestId("bars")).not.toBeInTheDocument();
  });
});
