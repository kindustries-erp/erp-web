import { beforeEach, describe, expect, it } from "vitest";
import { garageCaseExportLocale } from "../garageCaseExport.locale";
import {
  CASE_EXPORT_ALL_COLUMNS,
  CASE_EXPORT_DEFAULT_COLUMNS,
} from "./GarageCaseExportDrawer.columns.config";
import {
  buildCaseExportPayload,
  CASE_EXPORT_COLUMNS_STORAGE_KEY,
  caseStatusGroupOf,
  countCaseFilters,
  loadCaseExportColumns,
  toCaseExportHistoryItem,
} from "./GarageCaseExportDrawer.helper";

const period = {
  dateFrom: "2026-11-01",
  dateTo: "2026-11-30",
  dateType: "completion_date" as const,
  classification: "",
  status: "completed" as const,
};
const tableParams = {
  page: 3,
  pageSize: 20,
  summary_keys: "revenue",
  search: "PDV",
  sort: "-caseDate",
  column_filters: '{"statusTab":["completed"],"classification":["OJ_NGOAI"]}',
  column_search: '{"customerName":"An"}',
  date_ranges: '{"completedAt":{"from":"2026-01-01"}}',
};

describe("GarageCaseExportDrawer.helper", () => {
  beforeEach(() => window.localStorage.clear());

  it("theo kỳ chỉ gửi điều kiện kỳ, không mang bộ lọc bảng", () => {
    expect(
      buildCaseExportPayload({
        mode: "by-period",
        period,
        tableParams,
        selectedColumns: ["caseCode"],
      }),
    ).toEqual({
      mode: "by-period",
      date_from: "2026-11-01",
      date_to: "2026-11-30",
      date_type: "completion_date",
      classification: undefined,
      status: "completed",
      selectedColumns: ["caseCode"],
    });
  });

  // API từ chối field lạ nên không được gửi phân trang và khóa tổng.
  it("theo bộ lọc gửi lọc, sắp xếp của bảng, bỏ phân trang và khóa tổng", () => {
    const payload = buildCaseExportPayload({
      mode: "by-current-filter",
      period,
      tableParams,
      selectedColumns: ["caseCode"],
    });
    expect(payload).toMatchObject({
      search: "PDV",
      sort: "-caseDate",
      column_filters: tableParams.column_filters,
      date_ranges: tableParams.date_ranges,
    });
    for (const key of ["page", "pageSize", "summary_keys", "date_from"]) {
      expect(payload).not.toHaveProperty(key);
    }
  });

  it("đếm cột đang lọc, không tính nhóm trạng thái", () => {
    expect(countCaseFilters(tableParams)).toBe(3);
    expect(caseStatusGroupOf(tableParams)).toBe("completed");
    expect(countCaseFilters({})).toBe(0);
    expect(caseStatusGroupOf({})).toBeUndefined();
  });

  it("mặc định 41 cột; cột đã lưu bỏ khóa lạ, dữ liệu hỏng thì về mặc định", () => {
    expect(CASE_EXPORT_DEFAULT_COLUMNS).toHaveLength(41);
    expect(CASE_EXPORT_ALL_COLUMNS).toHaveLength(50);
    expect(loadCaseExportColumns()).toEqual(CASE_EXPORT_DEFAULT_COLUMNS);
    window.localStorage.setItem(
      CASE_EXPORT_COLUMNS_STORAGE_KEY,
      '["soChungTu","caseCode","createdAt"]',
    );
    expect(loadCaseExportColumns()).toEqual(["caseCode", "createdAt"]);
    window.localStorage.setItem(CASE_EXPORT_COLUMNS_STORAGE_KEY, "{");
    expect(loadCaseExportColumns()).toEqual(CASE_EXPORT_DEFAULT_COLUMNS);
  });

  it("lựa chọn lưu bằng khóa cũ được chèn sẵn các cột hoa hồng", () => {
    window.localStorage.setItem(
      "v2-garage-cases-export-columns",
      '["caseCode","costCommission"]',
    );

    expect(loadCaseExportColumns()).toEqual([
      "caseCode",
      "unassignedCommissionAmount",
      "costBrokerCommission",
      "costAssessorCommission",
      "costCommission",
      "costGeneralCommission",
    ]);
  });

  it("mọi cột đều có nhãn VI và EN", () => {
    for (const { columns } of [
      garageCaseExportLocale.vi,
      garageCaseExportLocale.en,
    ]) {
      expect(Object.keys(columns).sort()).toEqual(
        [...CASE_EXPORT_ALL_COLUMNS].sort(),
      );
    }
  });

  it("dòng lịch sử: đang tạo hiện phần trăm, lỗi hiện thông báo", () => {
    const labels = {
      allRange: "Tất cả",
      ready: "Sẵn sàng",
      failed: "Thất bại",
      running: (percent: number) => `Đang tạo ${percent}%`,
    };
    const row = {
      jobId: "j1",
      fileName: "a.xlsx",
      status: "RUNNING" as const,
      current: 5,
      total: 100,
      message: "",
      createdAt: "2026-11-30T08:00:00",
      canDownload: false,
    };
    expect(toCaseExportHistoryItem(row, labels)).toMatchObject({
      periodLabel: "Tất cả",
      statusTone: "running",
      statusLabel: "Đang tạo 5%",
    });
    expect(
      toCaseExportHistoryItem(
        {
          ...row,
          status: "FAILED",
          message: "Lỗi truy vấn",
          dateFrom: "2026-11-01",
          dateTo: "2026-11-30",
        },
        labels,
      ),
    ).toMatchObject({
      periodLabel: "01/11/2026 - 30/11/2026",
      statusTone: "failed",
      statusLabel: "Lỗi truy vấn",
    });
  });
});
