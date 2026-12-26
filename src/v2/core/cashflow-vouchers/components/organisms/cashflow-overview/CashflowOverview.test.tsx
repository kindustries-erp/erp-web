import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../../../cashflow-vouchers.locale";
import { CashflowOverview } from "./CashflowOverview";
import { cashflowOverviewFixture as data } from "./cashflowOverview.fixture";

type ChartOptions = { onClick?: (event: object, elements: object[]) => void };
const charts = vi.hoisted(() => [] as ChartOptions[]);
vi.mock("react-chartjs-2", () => ({
  Chart: ({ options }: { options: ChartOptions }) => {
    charts.push(options);
    return <div data-testid="bars" />;
  },
  Line: () => <div data-testid="line" />,
  Bar: () => null,
  Doughnut: () => null,
}));

const setup = (props: object = {}) => {
  charts.length = 0;
  const on = {
    onRetry: vi.fn(),
    onPeriodChange: vi.fn(),
    onOpenMonth: vi.fn(),
    onOpenPurpose: vi.fn(),
    onOpenUnclassified: vi.fn(),
    onOpenAccount: vi.fn(),
    onOpenVoucher: vi.fn(),
    onOpenPartners: vi.fn(),
  };
  render(
    <CashflowOverview
      data={data}
      isLoading={false}
      isError={false}
      period="2026-12"
      range={{
        from: "2026-12-01",
        to: "2026-12-26",
        compareFrom: "2026-11-01",
        compareTo: "2026-11-26",
      }}
      sources={["BANK", "CASH"]}
      {...on}
      {...props}
    />,
  );
  return on;
};
const click = (name: RegExp) =>
  userEvent.click(screen.getByRole("button", { name }));

describe("CashflowOverview", () => {
  it("hiện số dư, thu chi và chênh lệch có dấu", () => {
    setup();
    expect(screen.getByText("Đầu kỳ 1.620")).toBeInTheDocument();
    expect(screen.getByText("+360")).toBeInTheDocument();
    expect(screen.getByTestId("bars")).toBeInTheDocument();
    expect(screen.getByTestId("line")).toBeInTheDocument();
  });

  it("bấm tháng, mục đích, tài khoản và khoản chi gọi đúng chỗ", async () => {
    const on = setup();
    charts[0].onClick?.({}, [{ index: 10, datasetIndex: 0 }]);
    expect(on.onOpenMonth).toHaveBeenCalledWith("2026-11");
    await click(/^Lương/);
    expect(on.onOpenPurpose).toHaveBeenCalledWith("OUT", "SALARY");
    await click(/^Chưa phân loại/);
    expect(on.onOpenPurpose).toHaveBeenLastCalledWith("IN", null);
    await click(/Quỹ tiền mặt/);
    expect(on.onOpenAccount).toHaveBeenCalledWith(data.accounts[1]);
    await click(/Nhà cung cấp Ví dụ/);
    expect(on.onOpenVoucher).toHaveBeenCalledWith("v1");
    await click(/Xem theo đối tượng/);
    expect(on.onOpenPartners).toHaveBeenCalled();
  });

  it("nhắc phân loại chỉ có nút của nguồn được xem", async () => {
    const on = setup({ sources: ["CASH"] });
    expect(screen.getByText(/40\/119 giao dịch/)).toBeInTheDocument();
    expect(screen.queryByText(/sao kê ngân hàng/)).toBeNull();
    await click(/Lọc ở sổ quỹ/);
    expect(on.onOpenUnclassified).toHaveBeenCalledWith("CASH");
  });

  it("đã phân loại hết thì không nhắc", () => {
    setup({ data: { ...data, unclassifiedCount: 0 } });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("lỗi thì cho thử lại", async () => {
    const on = setup({ data: undefined, isError: true });
    await click(/Thử lại/);
    expect(on.onRetry).toHaveBeenCalled();
  });
});
