import { format, isValid, parseISO } from "date-fns";
import type { ExportHistoryItem } from "@/v2/core/export-jobs";
import type { V2ExportMode } from "@/v2/shared/components/molecules/v2-export-condition-section";
import type { V2ExportHistoryItem } from "@/v2/shared/components/molecules/v2-export-history-list";
import type {
  CaseExportPayload,
  CaseListParams,
} from "../domain/caseQuery.type";
import {
  CASE_EXPORT_ALL_COLUMNS,
  CASE_EXPORT_DEFAULT_COLUMNS,
} from "./GarageCaseExportDrawer.columns.config";

export const CASE_EXPORT_COLUMNS_STORAGE_KEY = "v2-garage-cases-export-columns";

/** Bộ cột đã lưu trên máy; bỏ khóa không còn tồn tại, rỗng thì dùng mặc định. */
export function loadCaseExportColumns(): string[] {
  try {
    const raw = window.localStorage.getItem(CASE_EXPORT_COLUMNS_STORAGE_KEY);
    const saved: unknown = raw ? JSON.parse(raw) : null;
    const known = Array.isArray(saved)
      ? CASE_EXPORT_ALL_COLUMNS.filter((key) => saved.includes(key))
      : [];
    return known.length ? known : CASE_EXPORT_DEFAULT_COLUMNS;
  } catch {
    return CASE_EXPORT_DEFAULT_COLUMNS;
  }
}

export function saveCaseExportColumns(columns: string[]) {
  try {
    window.localStorage.setItem(
      CASE_EXPORT_COLUMNS_STORAGE_KEY,
      JSON.stringify(columns),
    );
  } catch {
    // Trình duyệt chặn lưu trữ: chỉ mất lựa chọn ở lần mở sau.
  }
}

export interface CasePeriodConditions {
  dateFrom: string;
  dateTo: string;
  dateType: "completion_date" | "case_date";
  /** Mã danh mục; rỗng là mọi phân loại. */
  classification: string;
  status: "completed" | "all";
}

interface PayloadInput {
  mode: V2ExportMode;
  period: CasePeriodConditions;
  /** Tham số bảng đang gửi lên API danh sách. */
  tableParams: CaseListParams;
  selectedColumns: string[];
}

export function buildCaseExportPayload({
  mode,
  period,
  tableParams,
  selectedColumns,
}: PayloadInput): CaseExportPayload {
  if (mode === "by-current-filter") {
    const {
      search,
      sort,
      column_filters,
      column_search,
      column_operators,
      date_ranges,
    } = tableParams;
    return {
      mode,
      search,
      sort,
      column_filters,
      column_search,
      column_operators,
      date_ranges,
      selectedColumns,
    };
  }
  return {
    mode,
    date_from: period.dateFrom,
    date_to: period.dateTo,
    date_type: period.dateType,
    classification: period.classification || undefined,
    status: period.status,
    selectedColumns,
  };
}

const parseRecord = (raw?: string): Record<string, unknown> => {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
};

/** Số cột đang bị lọc. Nhóm trạng thái hiện ở dòng riêng nên không tính. */
export function countCaseFilters(params: CaseListParams) {
  const keys = new Set(
    [
      params.column_filters,
      params.column_search,
      params.column_operators,
      params.date_ranges,
    ].flatMap((raw) => Object.keys(parseRecord(raw))),
  );
  keys.delete("statusTab");
  return keys.size;
}

export function caseStatusGroupOf(params: CaseListParams): string | undefined {
  const value = parseRecord(params.column_filters).statusTab;
  return Array.isArray(value) ? String(value[0]) : undefined;
}

const displayDate = (iso: string | undefined, pattern: string) => {
  const date = iso ? parseISO(iso) : null;
  return date && isValid(date) ? format(date, pattern) : "-";
};

interface HistoryLabels {
  allRange: string;
  ready: string;
  failed: string;
  running: (percent: number) => string;
}

export function toCaseExportHistoryItem(
  row: ExportHistoryItem,
  labels: HistoryLabels,
): V2ExportHistoryItem {
  const tone =
    row.status === "COMPLETED"
      ? "ready"
      : row.status === "FAILED"
        ? "failed"
        : "running";
  const percent = row.total ? Math.floor((row.current / row.total) * 100) : 0;
  return {
    id: row.jobId,
    fileName: row.fileName,
    periodLabel:
      row.dateFrom || row.dateTo
        ? `${displayDate(row.dateFrom, "dd/MM/yyyy")} - ${displayDate(row.dateTo, "dd/MM/yyyy")}`
        : labels.allRange,
    createdAt: displayDate(row.createdAt, "dd/MM/yyyy HH:mm"),
    statusTone: tone,
    statusLabel:
      tone === "ready"
        ? labels.ready
        : tone === "failed"
          ? row.message || labels.failed
          : labels.running(percent),
    canDownload: row.canDownload,
  };
}
