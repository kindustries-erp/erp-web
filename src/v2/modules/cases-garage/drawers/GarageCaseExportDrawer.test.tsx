import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import { caseExportApi } from "../api/caseExportApi";
import { casesApi } from "../api/casesApi";
import { initMonth, monthFirstDay } from "@/v2/shared/utils/exportPeriod";
import { CASE_EXPORT_DEFAULT_COLUMNS } from "./GarageCaseExportDrawer.columns.config";
import { GarageCaseExportDrawer } from "./GarageCaseExportDrawer";

vi.mock("@/v2/core/export-jobs", () => ({
  saveBlob: vi.fn(),
  createExportJobApi: vi.fn(() => ({})),
}));
vi.mock("../api/caseExportApi", () => ({
  caseExportApi: {
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));
vi.mock("../api/casesApi", () => ({ casesApi: { configOptions: vi.fn() } }));

const history = (items: unknown[] = []) => ({
  items: items as never[],
  total: items.length,
  page: 1,
  pageSize: 10,
  totalPages: 1,
});
const doneJob = {
  jobId: "job-1",
  fileName: "bang-ke.xlsx",
  status: "COMPLETED",
  current: 100,
  total: 100,
  message: "",
  createdAt: "2026-11-30T08:00:00",
  canDownload: true,
};

const START = /^(Xuất Excel|Export Excel)$/;

const renderDrawer = (tableParams = {}) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCaseExportDrawer onClose={vi.fn()} tableParams={tableParams} />
    </QueryClientProvider>,
  );

describe("GarageCaseExportDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.mocked(casesApi.configOptions).mockResolvedValue({
      categories: [],
      attributeDefs: [],
    });
    vi.mocked(caseExportApi.listBackgroundHistory).mockResolvedValue(history());
    vi.mocked(caseExportApi.startBackgroundExport).mockResolvedValue({
      jobId: "job-1",
      message: "Đã bắt đầu",
    });
    vi.mocked(caseExportApi.downloadBackgroundFile).mockResolvedValue(
      new Blob(),
    );
  });

  it("xuất theo tháng hiện tại, phiếu đã kết thúc; xong thì tự tải một lần", async () => {
    renderDrawer();
    await waitFor(() =>
      expect(caseExportApi.listBackgroundHistory).toHaveBeenCalled(),
    );
    vi.mocked(caseExportApi.listBackgroundHistory).mockResolvedValue(
      history([doneJob]),
    );

    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() =>
      expect(saveBlob).toHaveBeenCalledWith(expect.any(Blob), "bang-ke.xlsx"),
    );
    expect(caseExportApi.startBackgroundExport).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "by-period",
        date_from: monthFirstDay(initMonth()),
        date_type: "completion_date",
        classification: undefined,
        status: "completed",
        selectedColumns: CASE_EXPORT_DEFAULT_COLUMNS,
      }),
    );
    expect(caseExportApi.downloadBackgroundFile).toHaveBeenCalledTimes(1);
  });

  it("file cũ trong lịch sử không tự tải", async () => {
    vi.mocked(caseExportApi.listBackgroundHistory).mockResolvedValue(
      history([doneJob]),
    );
    renderDrawer();
    await screen.findAllByText("bang-ke.xlsx");
    expect(caseExportApi.downloadBackgroundFile).not.toHaveBeenCalled();
  });

  it("theo filter hiện tại gửi bộ lọc của bảng", async () => {
    renderDrawer({ search: "PDV", page: 2 });
    fireEvent.click(
      screen.getByRole("radio", { name: /filter hiện tại|current filter/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() =>
      expect(caseExportApi.startBackgroundExport).toHaveBeenCalled(),
    );
    const [payload] = vi.mocked(caseExportApi.startBackgroundExport).mock
      .calls[0];
    expect(payload).toMatchObject({ mode: "by-current-filter", search: "PDV" });
    expect(payload).not.toHaveProperty("page");
    expect(payload).not.toHaveProperty("date_from");
  });
});
