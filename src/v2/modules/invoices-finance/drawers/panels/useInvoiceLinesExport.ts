import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useExportJobHistory } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoicePartnerScope } from "../../api/invoiceDrawerApi";
import {
  invoiceLinesExportApi,
  toLinesExportPayload,
} from "../../api/invoiceLinesExportApi";

const K = "v2.invoices.partnerLines.export";
export const INVOICE_LINES_EXPORT_HISTORY_KEY = [
  "invoices-finance",
  "lines-export-history",
];
const HISTORY_SOURCE = {
  api: invoiceLinesExportApi,
  queryKey: INVOICE_LINES_EXPORT_HISTORY_KEY,
  fallbackFileName: "bang_ke_hhdv.xlsx",
};

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Xuất Excel bảng kê HHDV bằng job nền. File xong thì tự tải; đóng rồi mở lại drawer khi job
 * còn chạy thì theo dõi tiếp job đó.
 */
export function useInvoiceLinesExport(
  scope: InvoicePartnerScope,
  query: V2TableQuery,
) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [jobId, setJobId] = React.useState<string | null>(null);
  const [starting, setStarting] = React.useState(false);
  const history = useExportJobHistory(jobId, HISTORY_SOURCE);
  const running = history.items.find((item) => item.statusTone === "running");
  const tracked = history.items.find((item) => item.id === jobId);

  const runningId = running?.id;
  React.useEffect(() => {
    if (runningId) setJobId(runningId);
  }, [runningId]);

  const failure = tracked?.statusTone === "failed" ? tracked.statusLabel : null;
  React.useEffect(() => {
    if (failure) notify("destructive", failure);
  }, [failure, jobId]);

  const start = async () => {
    setStarting(true);
    try {
      const job = await invoiceLinesExportApi.startBackgroundExport(
        toLinesExportPayload(scope, query),
      );
      // Server trả lại file vừa tạo với cùng bộ lọc: đã theo dõi rồi thì phải tự tải lại.
      if (job.reused && job.jobId === jobId && tracked?.canDownload) {
        history.download(job.jobId);
        return;
      }
      setJobId(job.jobId);
      notify(
        "success",
        t(`${K}.started`, "Đang tạo file Excel, xong sẽ tự tải về"),
      );
      await client.invalidateQueries({
        queryKey: INVOICE_LINES_EXPORT_HISTORY_KEY,
      });
    } catch (error) {
      notify(
        "destructive",
        (error instanceof Error && error.message) ||
          t(`${K}.startFailed`, "Không thể bắt đầu xuất Excel"),
      );
    } finally {
      setStarting(false);
    }
  };

  return {
    busy: starting || Boolean(running),
    progressLabel: running?.statusLabel,
    start: () => void start(),
  };
}
