import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../../../locales/invoices.locale";
import { invoiceOverviewFixture } from "./invoiceShapeDashboard.fixture";
import { InvoiceShapeDashboard } from "./InvoiceShapeDashboard";

type BarOptions = {
  onClick: (event: object, elements: object[]) => void;
};
const charts = vi.hoisted(() => [] as BarOptions[]);
vi.mock("react-chartjs-2", () => ({
  Chart: ({ options }: { options: BarOptions }) => {
    charts.push(options);
    return <div data-testid="chart" />;
  },
  Bar: () => null,
  Line: () => null,
  Doughnut: () => null,
}));

const setup = (props: object = {}) => {
  charts.length = 0;
  const handlers = {
    onRetry: vi.fn(),
    onPeriodChange: vi.fn(),
    onOpenMonth: vi.fn(),
    onOpenPartner: vi.fn(),
  };
  render(
    <InvoiceShapeDashboard
      data={invoiceOverviewFixture}
      isLoading={false}
      isError={false}
      period="2026-12"
      range={{
        from: "2026-12-01",
        to: "2026-12-26",
        compareFrom: "2026-11-01",
        compareTo: "2026-11-26",
      }}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
};

describe("InvoiceShapeDashboard", () => {
  it("hiện số của kỳ kèm so sánh kỳ trước", () => {
    setup();
    expect(screen.getByText("2.140")).toBeInTheDocument();
    expect(screen.getAllByText(/so với 01\/11–26\/11/)).toHaveLength(3);
    expect(screen.getAllByTestId("chart")).toHaveLength(2);
  });

  it("bấm cột mua vào mở đúng chiều và tháng", () => {
    const { onOpenMonth } = setup();
    const event = {
      native: new Event("click"),
      chart: { getElementsAtEventForMode: () => [{ datasetIndex: 1 }] },
    };
    charts[0].onClick(event, [{ index: 10, datasetIndex: 0 }]);
    expect(onOpenMonth).toHaveBeenCalledWith("IN", "2026-11");
  });

  it("bấm khách hàng và nhà cung cấp", async () => {
    const { onOpenPartner } = setup();
    await userEvent.click(screen.getByRole("button", { name: /Khách A/ }));
    expect(onOpenPartner).toHaveBeenCalledWith(
      "OUT",
      invoiceOverviewFixture.customers.items[0],
    );
    await userEvent.click(screen.getByRole("button", { name: /NCC A/ }));
    expect(onOpenPartner).toHaveBeenLastCalledWith(
      "IN",
      invoiceOverviewFixture.suppliers.items[0],
    );
  });

  it("lỗi thì báo và cho thử lại, vẫn đổi được kỳ", async () => {
    const { onRetry } = setup({ data: undefined, isError: true });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "Quý" })).toBeInTheDocument();
  });
});
