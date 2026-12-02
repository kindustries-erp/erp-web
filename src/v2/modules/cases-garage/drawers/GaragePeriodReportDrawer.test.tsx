import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import {
  initMonth,
  monthFirstDay,
  monthLastDay,
} from "@/v2/shared/utils/exportPeriod";
import { periodReportExportApi } from "../api/periodReportExportApi";
import { PERIOD_REPORT_SECTIONS } from "../domain/periodReport.type";
import { GaragePeriodReportDrawer } from "./GaragePeriodReportDrawer";
import { toPeriodReportSections } from "./GaragePeriodReportDrawer.hook";

vi.mock("@/v2/core/export-jobs", () => ({
  saveBlob: vi.fn(),
  createExportJobApi: vi.fn(() => ({})),
}));
vi.mock("../api/periodReportExportApi", () => ({
  periodReportExportApi: {
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));

const api = vi.mocked(periodReportExportApi);
const history = (items: unknown[] = []) => ({
  items: items as never[],
  total: items.length,
  page: 1,
  pageSize: 10,
  totalPages: 1,
});
const doneJob = {
  jobId: "job-9",
  fileName: "Bao_cao_Garage_T11.xlsx",
  status: "COMPLETED",
  current: 100,
  total: 100,
  message: "",
  createdAt: "2026-12-02T08:00:00",
  canDownload: true,
};
const START = /^(Xuất Excel|Export Excel)$/;

const renderDrawer = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GaragePeriodReportDrawer onClose={vi.fn()} />
    </QueryClientProvider>,
  );

describe("GaragePeriodReportDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listBackgroundHistory.mockResolvedValue(history());
    api.startBackgroundExport.mockResolvedValue({
      jobId: "job-9",
      message: "Đã bắt đầu",
    });
    api.downloadBackgroundFile.mockResolvedValue(new Blob());
  });

  it("chỉ xuất theo kỳ: không có lựa chọn chế độ xuất", async () => {
    renderDrawer();
    await waitFor(() => expect(api.listBackgroundHistory).toHaveBeenCalled());
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("mặc định tháng hiện tại, đủ 6 mục; xong thì tự tải file một lần", async () => {
    renderDrawer();
    await waitFor(() => expect(api.listBackgroundHistory).toHaveBeenCalled());
    api.listBackgroundHistory.mockResolvedValue(history([doneJob]));

    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() =>
      expect(saveBlob).toHaveBeenCalledWith(
        expect.any(Blob),
        "Bao_cao_Garage_T11.xlsx",
      ),
    );
    expect(api.startBackgroundExport).toHaveBeenCalledWith({
      from: monthFirstDay(initMonth()),
      to: monthLastDay(initMonth()),
      reportSections: [...PERIOD_REPORT_SECTIONS],
    });
    expect(api.downloadBackgroundFile).toHaveBeenCalledTimes(1);
  });

  it("file cũ trong lịch sử không tự tải", async () => {
    api.listBackgroundHistory.mockResolvedValue(history([doneJob]));
    renderDrawer();
    await screen.findAllByText("Bao_cao_Garage_T11.xlsx");
    expect(api.downloadBackgroundFile).not.toHaveBeenCalled();
  });
});

describe("toPeriodReportSections", () => {
  it("giữ thứ tự chuẩn và bỏ khóa lạ", () => {
    expect(toPeriodReportSections(["cashflow", "x", "pnl"])).toEqual([
      "pnl",
      "cashflow",
    ]);
  });
});
