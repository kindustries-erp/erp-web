import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";

const jobs = vi.hoisted(() => ({
  startBackgroundExport: vi.fn(),
  listBackgroundHistory: vi.fn(),
  downloadBackgroundFile: vi.fn(),
}));
const factory = vi.hoisted(() => vi.fn());

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));
vi.mock("../../api/debtsGarageExportApi", async (orig) => ({
  ...(await orig<object>()),
  debtsGarageExportApi: (kind: string) => {
    factory(kind);
    return jobs;
  },
}));

import { DebtExportDrawer } from "./DebtExportDrawer";

const receivableQuery = {
  page: 1,
  pageSize: 50,
  search: "30A",
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
} as unknown as V2TableQuery;

const renderDrawer = (initialKind: "customers" | "all" = "customers") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DebtExportDrawer
        onClose={vi.fn()}
        initialKind={initialKind}
        filter={{ groupBy: "vehicle", scope: "outstanding" }}
        queries={{ RECEIVABLE: receivableQuery }}
      />
    </QueryClientProvider>,
  );

describe("DebtExportDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    jobs.listBackgroundHistory.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    });
    jobs.startBackgroundExport.mockResolvedValue({
      jobId: "j1",
      message: "OK",
    });
  });

  it("Phải thu: tóm tắt bộ lọc và xuất theo bảng Phải thu", async () => {
    renderDrawer();
    expect(
      await screen.findByText("Xuất Excel công nợ garage"),
    ).toBeInTheDocument();
    // "Còn nợ" vừa là phạm vi đang chọn vừa là tên cột trong file
    expect(screen.getAllByText("Còn nợ").length).toBeGreaterThan(1);
    expect(screen.getByText("30A")).toBeInTheDocument();
    expect(screen.getByText("Bảo hiểm")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Xuất Excel|Bắt đầu/i }),
    );
    await waitFor(() => expect(jobs.startBackgroundExport).toHaveBeenCalled());
    expect(factory).toHaveBeenLastCalledWith("customers");
    expect(jobs.startBackgroundExport.mock.calls[0][0]).toEqual({
      search: "30A",
      groupBy: "vehicle",
      scope: "outstanding",
    });
  });

  it("đổi sang Cả hai: gọi job all, chỉ gửi cách gộp và phạm vi", async () => {
    renderDrawer();
    fireEvent.click(await screen.findByRole("radio", { name: /Cả hai/ }));
    expect(screen.queryByText("30A")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: /Xuất Excel|Bắt đầu/i }),
    );
    await waitFor(() => expect(jobs.startBackgroundExport).toHaveBeenCalled());
    expect(factory).toHaveBeenLastCalledWith("all");
    expect(jobs.startBackgroundExport.mock.calls[0][0]).toEqual({
      groupBy: "vehicle",
      scope: "outstanding",
    });
  });
});
