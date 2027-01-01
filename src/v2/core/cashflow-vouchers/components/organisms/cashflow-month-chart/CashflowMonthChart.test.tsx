import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import { cashflowMonthsFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowMonthChart } from "./CashflowMonthChart";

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

describe("CashflowMonthChart", () => {
  beforeEach(() => {
    charts.length = 0;
  });

  it("cột vào, ra và đường ròng đúng số từng tháng", () => {
    render(<CashflowMonthChart months={cashflowMonthsFixture} />);
    const [cashIn, cashOut, net] = charts[0].data.datasets;
    expect(cashIn.data[2]).toBe(426_832_816);
    expect(cashOut.data[2]).toBe(83_193_800);
    expect(net.label).toBe("Dòng tiền ròng");
    expect(net.data).toEqual([184_400_000, -107_000_000, 343_639_016]);
  });

  it("bấm một tháng thì trả về đúng tháng đó", () => {
    const onSelectMonth = vi.fn();
    render(
      <CashflowMonthChart
        months={cashflowMonthsFixture}
        onSelectMonth={onSelectMonth}
      />,
    );
    charts[0].options.onClick?.({}, [{ index: 1, datasetIndex: 0 }]);
    expect(onSelectMonth).toHaveBeenCalledWith("2026-11");
  });

  it("đang tải thì chưa vẽ biểu đồ", () => {
    render(<CashflowMonthChart loading />);
    expect(screen.queryByTestId("bars")).not.toBeInTheDocument();
  });
});
