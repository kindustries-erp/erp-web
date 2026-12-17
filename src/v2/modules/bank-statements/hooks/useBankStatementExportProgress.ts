import {
  useExportJobProgress,
  type ExportJobProgressConfig,
} from "@/v2/core/export-jobs";
import {
  BANK_STATEMENT_EXPORT_STREAM_PATH,
  bankStatementExportApi,
  CASHFLOW_MANAGEMENT_EXPORT_STREAM_PATH,
  cashflowManagementExportApi,
  type BankStatementExportApi,
} from "../api/bankStatementExportApi";
import { useBankStatementExportProgressStore } from "../stores/useBankStatementExportProgressStore";

/** Nguồn xuất: V1 (`bank-transactions-core`) hoặc dòng tiền V2 (`cashflow-vouchers-management`). */
export type BankStatementExportVariant = "legacy" | "cashflow";

const buildConfig = (
  streamPath: string,
  api: BankStatementExportApi,
): ExportJobProgressConfig => ({
  streamPath,
  processId: "bank-statement-xlsx-export",
  useStore: useBankStatementExportProgressStore,
  downloadFile: (jobId) => api.downloadBackgroundFile(jobId),
  defaultFileName: "sao_ke.xlsx",
  logLabel: "xuất sao kê",
  text: {
    failed: {
      key: "v2.bankStatements.export.progress.failed",
      fallback: "Tạo file thất bại.",
    },
    noJob: {
      key: "v2.bankStatements.export.progress.noJob",
      fallback: "Không có file nào đang sẵn sàng.",
    },
  },
});

/** Cấu hình dựng sẵn ở mức module để tham chiếu ổn định giữa các lần render. */
const CONFIGS: Record<BankStatementExportVariant, ExportJobProgressConfig> = {
  legacy: buildConfig(
    BANK_STATEMENT_EXPORT_STREAM_PATH,
    bankStatementExportApi,
  ),
  cashflow: buildConfig(
    CASHFLOW_MANAGEMENT_EXPORT_STREAM_PATH,
    cashflowManagementExportApi,
  ),
};

/**
 * Nghe tiến độ xuất sao kê qua SSE và cung cấp tải file đã sẵn sàng.
 * Khi token đổi thì kết nối lại. Mặc định dùng nguồn V1.
 */
export const useBankStatementExportProgress = (
  variant: BankStatementExportVariant = "legacy",
) => useExportJobProgress(CONFIGS[variant]);
