import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CasesDashboardKpiCard } from "./CasesDashboardKpiCard";
import { CasesDashboardPeriodKpiCard } from "./CasesDashboardPeriodKpiCard";
import { CasesDashboardProjectedCard } from "./CasesDashboardProjectedCard";
import { CasesDashboardFunnel } from "./CasesDashboardFunnel";
import { CasesDashboardClassificationTable } from "./CasesDashboardClassificationTable";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";

describe("lõi dashboard garage: thẻ KPI kỳ & dự thu V2", () => {
  it("CasesDashboardPeriodKpiCard hiển thị đủ xe, lệnh, thu tiền và 4 pill giai đoạn click được", () => {
    const onCardClick = vi.fn();
    const onStageClick = vi.fn();
    render(
      <CasesDashboardPeriodKpiCard
        title="Tháng này"
        vehicles={12}
        cases={15}
        totalAmountWithTax={50000000}
        revenue={45000000}
        profit={12000000}
        paidAmount={30000000}
        outstandingAmount={20000000}
        collectionRate={60}
        stages={[
          { key: "intake", vehicles: 2, amount: 0 },
          { key: "quotation", vehicles: 3, amount: 10000000 },
          { key: "inProgress", vehicles: 4, amount: 20000000 },
          { key: "completed", vehicles: 3, amount: 20000000 },
        ]}
        classifications={[]}
        onCardClick={onCardClick}
        onStageClick={onStageClick}
        testId="period-month"
      />,
    );

    expect(screen.getByTestId("period-month-counts").textContent).toContain(
      "12",
    );
    expect(screen.getByText("60%")).toBeTruthy();
    fireEvent.click(screen.getByTestId("period-month-stage-quotation"));
    expect(onStageClick).toHaveBeenCalledWith("quotation");
  });

  it("CasesDashboardProjectedCard hiển thị tổng và 4 phân loại", () => {
    const onClassificationClick = vi.fn();
    render(
      <CasesDashboardProjectedCard
        title="Dự thu hôm nay"
        vehicles={5}
        amount={15000000}
        classifications={[
          { key: "SUA_CHUA_CHUNG", vehicles: 3, amount: 10000000 },
          { key: "KHAC", vehicles: 2, amount: 5000000 },
        ]}
        onClassificationClick={onClassificationClick}
        testId="proj-today"
      />,
    );

    expect(screen.getByTestId("proj-today-counts").textContent).toContain("5");
    fireEvent.click(screen.getByText("Sửa chữa chung"));
    expect(onClassificationClick).toHaveBeenCalledWith("SUA_CHUA_CHUNG");
  });
});

describe("lõi dashboard garage: thẻ KPI", () => {
  it("hiển thị số xe và số lệnh tách bạch (không gộp thành một số)", () => {
    render(
      <CasesDashboardKpiCard
        title="Tháng này"
        counts={{ vehicles: 4, cases: 6, amount: 1000 }}
        testId="kpi-month"
      />,
    );

    const counts = screen.getByTestId("kpi-month-counts").textContent ?? "";
    expect(counts).toContain(formatNumber(4));
    expect(counts).toContain(formatNumber(6));
    expect(screen.getByText("Tháng này")).toBeTruthy();
  });
});

describe("lõi dashboard garage: phễu", () => {
  const rows = [
    { key: "quotation" as const, vehicles: 2, amount: 200, rate: 50 },
    { key: "completed" as const, vehicles: 3, amount: 300, rate: 75 },
  ];

  it("render một dòng cho mỗi giai đoạn", () => {
    render(<CasesDashboardFunnel rows={rows} />);

    expect(screen.getByTestId("funnel-row-quotation")).toBeTruthy();
    expect(screen.getByTestId("funnel-row-completed")).toBeTruthy();
  });

  it("không có onStageClick thì không có nút bấm", () => {
    render(<CasesDashboardFunnel rows={rows} />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("có onStageClick thì bấm giai đoạn trả về đúng khóa", () => {
    const onStageClick = vi.fn();
    render(<CasesDashboardFunnel rows={rows} onStageClick={onStageClick} />);

    const row = screen.getByTestId("funnel-row-completed");
    fireEvent.click(row.querySelector("button") as HTMLButtonElement);

    expect(onStageClick).toHaveBeenCalledWith("completed");
  });
});

describe("lõi dashboard garage: bảng phân loại", () => {
  it("render dòng theo phân loại với xe, lệnh và tiền", () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <CasesDashboardClassificationTable
          rows={[
            { key: "SUA_CHUA_CHUNG", vehicles: 1234, cases: 7, amount: 500 },
            { key: "KHAC", vehicles: 0, cases: 0, amount: 0 },
          ]}
        />
      </QueryClientProvider>,
    );

    const table = screen.getByTestId("cases-dashboard-classification");
    expect(table.textContent).toContain(formatNumber(1234));
    expect(table.querySelectorAll("tbody tr")).toHaveLength(2);
  });
});
