import { createExportJobApi } from "@/v2/core/export-jobs";
import type { PeriodReportExportPayload } from "../domain/periodReport.type";

import { branchHeaders } from "./garageRequest";

const ROOT = "/api/v2/cases-dashboard-garage/export/period";

const jobApi = createExportJobApi<PeriodReportExportPayload>(
  `${ROOT}/background`,
);

/** Job nền xuất báo cáo kỳ garage (tab Tổng quan). */
export const periodReportExportApi = {
  ...jobApi,
  /** Bỏ trống chi nhánh là toàn công ty, như số trên tab Tổng quan. */
  startBackgroundExport: (
    payload: PeriodReportExportPayload,
    branchId?: string,
  ) => jobApi.startBackgroundExport(payload, branchHeaders(branchId)),
};
