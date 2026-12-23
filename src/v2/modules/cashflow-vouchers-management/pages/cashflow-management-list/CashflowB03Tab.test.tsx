import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ b03Report: vi.fn() }));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));

import { CashflowB03Tab } from "./CashflowB03Tab";

describe("CashflowB03Tab", () => {
  it("gọi API theo năm đang xem và vẽ báo cáo", async () => {
    api.b03Report.mockResolvedValue({
      form: "B03-DNN",
      year: 2026,
      branchId: null,
      rows: [
        {
          code: "01",
          kind: "line",
          label: "x",
          months: Array.from({ length: 12 }, () => 10),
          total: 120,
        },
      ],
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CashflowB03Tab initialYear={2026} />
      </QueryClientProvider>,
    );
    expect(await screen.findByTestId("b03-row-01")).toBeTruthy();
    expect(api.b03Report).toHaveBeenCalledWith(2026, null);
    expect(screen.getByText(/B03-DNN/)).toBeTruthy();
  });
});
