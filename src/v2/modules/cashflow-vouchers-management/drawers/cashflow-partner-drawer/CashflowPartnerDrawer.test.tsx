import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../cashflowManagement.locale";

type Options = { onClick: (event: object, elements: object[]) => void };
const chart = vi.hoisted(() => ({ options: null as Options | null }));
const api = vi.hoisted(() => ({
  partnerDetail: vi.fn(),
  partnerVouchers: vi.fn(),
}));
vi.mock("react-chartjs-2", () => ({
  Chart: ({ options }: { options: Options }) => {
    chart.options = options;
    return <div data-testid="bars" />;
  },
  Line: () => null,
  Bar: () => null,
  Doughnut: () => null,
}));
vi.mock("../../api/cashflowOverviewApi", () => ({ cashflowOverviewApi: api }));

import { CashflowPartnerDrawer } from "./CashflowPartnerDrawer";

const range = {
  from: "2026-12-01",
  to: "2026-12-26",
  compareFrom: "2026-11-01",
  compareTo: "2026-11-26",
};
const setup = (partnerKey: string | null = "name_a") => {
  const onOpenVoucher = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <CashflowPartnerDrawer
        partnerKey={partnerKey}
        range={range}
        onClose={vi.fn()}
        onOpenVoucher={onOpenVoucher}
      />
    </QueryClientProvider>,
  );
  return onOpenVoucher;
};

describe("CashflowPartnerDrawer", () => {
  beforeEach(() => {
    api.partnerDetail.mockReset().mockResolvedValue({
      partnerKey: "name_a",
      partnerId: null,
      name: "Công ty A",
      cashIn: 5_000_000,
      cashOut: 2_000_000,
      net: 3_000_000,
      count: 2,
      lastDate: "2026-12-20",
      months: [
        { month: "2026-11", cashIn: 1, cashOut: 0 },
        { month: "2026-12", cashIn: 5_000_000, cashOut: 2_000_000 },
      ],
      accounts: [{ account: "0001", bank: "VCB", count: 2 }],
    });
    api.partnerVouchers.mockReset().mockResolvedValue({
      items: [
        {
          id: "v1",
          voucherCode: "PT1",
          voucherType: "RECEIPT",
          status: "CONFIRMED",
          transDate: "2026-12-20",
          transactedAt: "2026-12-20T03:00:00Z",
          amount: 5_000_000,
          referenceNumber: "REF1",
          description: "thu tiền",
        },
      ],
      total: 1,
    });
  });

  it("đóng thì không gọi API", () => {
    setup(null);
    expect(api.partnerDetail).not.toHaveBeenCalled();
  });

  it("hiện số của kỳ, tài khoản và giao dịch; bấm dòng mở giao dịch", async () => {
    const onOpenVoucher = setup();
    expect(await screen.findByText("Công ty A")).toBeInTheDocument();
    expect(screen.getByText("0001 · VCB")).toBeInTheDocument();
    await userEvent.click(await screen.findByText("REF1"));
    expect(onOpenVoucher).toHaveBeenCalledWith("v1");
  });

  it("bấm một tháng thì lọc giao dịch của tháng, bấm lại về cả kỳ", async () => {
    setup();
    await screen.findByTestId("bars");
    expect(api.partnerVouchers.mock.calls[0][0].summaryKeys).toEqual([
      "signedAmount",
    ]);
    act(() => chart.options?.onClick({}, [{ index: 0, datasetIndex: 0 }]));
    await waitFor(() =>
      expect(api.partnerVouchers.mock.lastCall?.[1]).toEqual({
        partnerKey: "name_a",
        from: "2026-11-01",
        to: "2026-11-30",
      }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Về cả kỳ" }));
    expect(screen.getByText("Giao dịch 01/12–26/12")).toBeInTheDocument();
  });

  it("lỗi tải chi tiết thì báo", async () => {
    api.partnerDetail.mockRejectedValue(new Error("x"));
    setup();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không tải được chi tiết đối tượng.",
    );
  });
});
