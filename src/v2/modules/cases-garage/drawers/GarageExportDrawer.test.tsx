import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { caseExportApi } from "../api/caseExportApi";
import { periodReportExportApi } from "../api/periodReportExportApi";
import { GarageExportDrawer } from "./GarageExportDrawer";

vi.mock("../api/caseExportApi", () => ({
  caseExportApi: {
    listBackgroundHistory: vi.fn(),
    startBackgroundExport: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));

vi.mock("../api/periodReportExportApi", () => ({
  periodReportExportApi: {
    listBackgroundHistory: vi.fn(),
    startBackgroundExport: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));

vi.mock("../api/queries/useCaseConfigOptionsQuery", () => ({
  useCaseConfigOptionsQuery: () => ({ data: { categories: [] } }),
}));

const renderDrawer = (props: Parameters<typeof GarageExportDrawer>[0]) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageExportDrawer {...props} />
    </QueryClientProvider>,
  );

describe("GarageExportDrawer (unified V1-style)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(caseExportApi.listBackgroundHistory).mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 10, total: 0, totalPages: 1 },
    } as never);
    vi.mocked(periodReportExportApi.listBackgroundHistory).mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 10, total: 0, totalPages: 1 },
    } as never);
  });

  it("mở mặc định Báo cáo theo kỳ: ẩn Cột xuất Excel, hiện Nội dung báo cáo và chuyển sang Bảng kê phiếu dịch vụ được", () => {
    renderDrawer({ onClose: vi.fn(), defaultKind: "period" });

    expect(screen.getByText("Xuất Excel báo cáo Garage")).toBeTruthy();
    expect(screen.getByText("Loại báo cáo")).toBeTruthy();
    expect(screen.getByText("Nội dung báo cáo")).toBeTruthy();
    expect(screen.queryByText("Cột xuất Excel")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "Bảng kê phiếu dịch vụ" }));
    expect(screen.getByText("Cột xuất Excel")).toBeTruthy();
    expect(screen.queryByText("Nội dung báo cáo")).toBeNull();
  });

  it("mở mặc định Bảng kê phiếu dịch vụ khi mở từ tab Phiếu dịch vụ", () => {
    renderDrawer({
      onClose: vi.fn(),
      defaultKind: "cases",
      tableParams: { search: "PDV" },
    });

    expect(screen.getByText("Cột xuất Excel")).toBeTruthy();
    expect(screen.getByText("Theo filter hiện tại")).toBeTruthy();
    expect(screen.queryByText("Nội dung báo cáo")).toBeNull();
  });

  it("Báo cáo lợi nhuận: chỉ chọn kỳ, gửi template profit", async () => {
    vi.mocked(caseExportApi.startBackgroundExport).mockResolvedValue({
      jobId: "j1",
      message: "",
    } as never);
    renderDrawer({
      onClose: vi.fn(),
      defaultKind: "cases",
      tableParams: { search: "PDV" },
    });

    fireEvent.click(screen.getByRole("tab", { name: "Báo cáo lợi nhuận" }));
    expect(screen.queryByText("Cột xuất Excel")).toBeNull();
    expect(screen.queryByText("Theo filter hiện tại")).toBeNull();
    expect(screen.queryByText("Phân loại vụ việc")).toBeNull();
    expect(screen.getByText(/Không gồm phiếu OJ/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Xuất Excel" }));
    await waitFor(() =>
      expect(caseExportApi.startBackgroundExport).toHaveBeenCalledWith({
        mode: "by-period",
        template: "profit",
        date_from: expect.stringMatching(/^\d{4}-\d{2}-01$/),
        date_to: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }),
    );
  });
});
