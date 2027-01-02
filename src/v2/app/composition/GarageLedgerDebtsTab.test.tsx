import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));

import { GarageLedgerDebtsTab } from "./GarageLedgerDebtsTab";

const LIST = "/api/v2/invoice-debts-finance";
const calls = (url: string) => http.get.mock.calls.filter((c) => c[0] === url);
let branches: object[];

const renderTab = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageLedgerDebtsTab />
    </QueryClientProvider>,
  );

describe("GarageLedgerDebtsTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/cashflow-garage?tab=ledger");
    branches = [
      {
        id: "dt",
        code: "ĐT",
        name: "Đào Trí",
        branchNo: "02",
        unitKeys: ["dao-tri"],
      },
      {
        id: "pq",
        code: "PQ",
        name: "Phổ Quang",
        branchNo: "01",
        unitKeys: ["garage"],
      },
    ];
    http.get.mockImplementation((url: string) =>
      Promise.resolve({
        data:
          url === "/api/v2/branches"
            ? { items: branches }
            : {
                items: [],
                pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
                summaries: {},
                extraData: { totalBalance: 0 },
              },
      }),
    );
  });

  it("mọi request công nợ gửi chi nhánh Garage; đổi phần thì tải đúng chiều", async () => {
    renderTab();
    await waitFor(() => expect(calls(LIST).length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole("tab", { name: "Phải trả" }));
    await waitFor(() =>
      expect(calls(LIST).slice(-1)[0][1].params.partner_type).toBe("SUPPLIER"),
    );
    fireEvent.click(screen.getByRole("tab", { name: "Chờ hóa đơn" }));
    await waitFor(() =>
      expect(calls(`${LIST}/pending-invoices`)).toHaveLength(1),
    );
    expect(screen.queryByTestId("invoice-debts-flag-filter")).toBeNull();
    for (const [url, config] of http.get.mock.calls) {
      if (!url.startsWith(LIST)) continue;
      expect(config.headers).toEqual({
        "x-erp-branch-id": "pq",
        "x-erp-branch-strict": "1",
      });
    }
    expect(window.location.search).toContain("ledger.view=pending-invoices");
  });

  it("không có chi nhánh Garage: báo rõ và không gọi API công nợ", async () => {
    branches = [];
    renderTab();
    expect(
      await screen.findByText(/Không tìm thấy chi nhánh của Garage/),
    ).toBeInTheDocument();
    expect(calls(LIST)).toHaveLength(0);
  });
});
