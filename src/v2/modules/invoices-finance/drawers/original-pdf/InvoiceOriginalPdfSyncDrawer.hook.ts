import "../../locales/invoicesSync.locale";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useInvoiceSyncPeriod } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceSyncDirection,
  InvoiceSyncStage,
} from "../../api/dtos/invoiceSync.dto";
import { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import { useAttachRunningSync } from "../../hooks/useAttachRunningSync";
import { useInvoiceSyncRun } from "../../hooks/useInvoiceSyncRun";
import { toSyncProgressModel } from "../invoice-sync/invoiceSyncTerminal.helper";

const K = "v2.invoicesSync.originalPdf";
const ORIGINAL_PDF_KINDS = ["original-pdf"] as const;

/**
 * Tải PDF gốc NCC theo chiều và kỳ. Lấy `runId` TRƯỚC khi gửi để terminal nhận đủ từng
 * hóa đơn (nguồn hoặc lý do lỗi). Lượt sống ở store của trang: đóng drawer lượt vẫn chạy,
 * mở lại thấy đủ log; 409 thì nối vào lượt đang chạy; trang tự làm mới bảng khi lượt xong.
 */
export function useInvoiceOriginalPdfSyncDrawer(
  open: boolean,
  initialDirection: InvoiceSyncDirection,
  onClose: () => void,
) {
  const { t } = useV2Translation();
  const { startOriginalPdfSync } = useInvoiceSyncMutations();
  const period = useInvoiceSyncPeriod();
  const [direction, setDirection] = useState(initialDirection);
  const stream = useInvoiceSyncRun({
    kinds: ORIGINAL_PDF_KINDS,
    direction,
    open,
  });
  const attachSync = useAttachRunningSync(stream);
  const [includeFailed, setIncludeFailed] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const { reset: resetPeriod } = period;
  useEffect(() => {
    if (!open) return;
    setDirection(initialDirection);
    setIncludeFailed(false);
    setError(undefined);
    resetPeriod();
  }, [open]);

  const stageLabel = useCallback(
    (stage: InvoiceSyncStage) => t(`v2.invoicesSync.stage.${stage}`, stage),
    [t],
  );
  const progress = useMemo(
    () => toSyncProgressModel(stream.run, stageLabel),
    [stream.run, stageLabel],
  );

  const submit = () => {
    if (!period.dateFrom || !period.dateTo) {
      setError(t(`${K}.dateRequired`, "Chọn khoảng ngày"));
      return;
    }
    setError(undefined);
    const runId = stream.start("original-pdf");
    startOriginalPdfSync.mutate(
      {
        direction,
        dateFrom: period.dateFrom,
        dateTo: period.dateTo,
        includeFailed,
        runId,
      },
      {
        // Không có HĐ nào cần tải: server kết thúc ngay, đóng terminal nếu lỡ sự kiện `done`.
        onSuccess: (res) => {
          if (!res.total) stream.complete(runId);
        },
        onError: (err) =>
          attachSync.handleStartError(
            err,
            t(`${K}.startFailed`, "Không bắt đầu được tải PDF gốc"),
          ),
      },
    );
  };

  return {
    direction,
    setDirection,
    includeFailed,
    setIncludeFailed,
    error,
    period,
    progress,
    running: startOriginalPdfSync.isPending || stream.running,
    starting: startOriginalPdfSync.isPending,
    runNotice: attachSync.notice,
    handleClose: () => attachSync.closeInBackground(onClose),
    submit,
  };
}
