import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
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
});
