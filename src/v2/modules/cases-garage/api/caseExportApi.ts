import { createExportJobApi } from "@/v2/core/export-jobs";
import type { CaseExportPayload } from "../domain/caseQuery.type";

import { branchHeaders } from "./garageRequest";

const ROOT = "/api/v2/cases-garage/export/excel";

/** Luồng tiến độ (SSE), dùng với `useExportJobProgress`. */
export const CASE_EXPORT_STREAM_PATH = `${ROOT}/progress`;

const jobApi = createExportJobApi<CaseExportPayload>(`${ROOT}/background`);

export const caseExportApi = {
  ...jobApi,
  /** Chi nhánh đang chọn quyết định phạm vi file; bỏ trống là mọi chi nhánh. */
  startBackgroundExport: (payload: CaseExportPayload, branchId?: string) =>
    jobApi.startBackgroundExport(payload, branchHeaders(branchId)),
};
