import "../../locales/invoicesSync.locale";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useInvoiceSyncPeriod } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  InvoiceSyncDirection,
  InvoiceSyncStage,
} from "../../api/dtos/invoiceSync.dto";
import { invalidateInvoiceLists } from "../../api/mutations/invalidateInvoiceLists";
import { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import { useInvoicePortalConfigQuery } from "../../api/queries/useInvoicePortalQueries";
import { useInvoiceSyncStream } from "../../hooks/useInvoiceSyncStream";
import { toSyncProgressModel } from "../invoice-sync/invoiceSyncTerminal.helper";
import { taxCodeFromPortalUsername } from "./originalPdf.helper";

const K = "v2.invoicesSync.originalPdf";

/**
 * Tải PDF gốc NCC theo chiều và kỳ. Lấy `runId` TRƯỚC khi gửi để terminal SSE nhận đủ từng
 * hóa đơn (nguồn hoặc lý do lỗi). Lượt kết thúc thì làm mới bảng.
 */
export function useInvoiceOriginalPdfSyncDrawer(
  open: boolean,
  initialDirection: InvoiceSyncDirection,
) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const portal = useInvoicePortalConfigQuery(open);
  const stream = useInvoiceSyncStream(open);
  const { startOriginalPdfSync } = useInvoiceSyncMutations();
  const period = useInvoiceSyncPeriod();
  const [direction, setDirection] = useState(initialDirection);
  const [includeFailed, setIncludeFailed] = useState(false);
  const [taxCodeDraft, setTaxCode] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  const { reset: resetPeriod } = period;
  const { reset: resetStream } = stream;
  useEffect(() => {
    if (!open) return;
    setDirection(initialDirection);
    setIncludeFailed(false);
    setTaxCode(null);
    setError(undefined);
    resetPeriod();
    resetStream();
  }, [open]);

  const status = stream.run.status;
  const prevStatus = useRef(status);
  useEffect(() => {
    const finished = status === "done" || status === "error";
    if (finished && prevStatus.current === "running")
      invalidateInvoiceLists(queryClient);
    prevStatus.current = status;
  }, [status, queryClient]);

  const stageLabel = useCallback(
    (stage: InvoiceSyncStage) => t(`v2.invoicesSync.stage.${stage}`, stage),
    [t],
  );
  const progress = useMemo(
    () => toSyncProgressModel(stream.run, stageLabel),
    [stream.run, stageLabel],
  );

  const taxCode =
    taxCodeDraft ?? taxCodeFromPortalUsername(portal.data?.username);

  const submit = () => {
    if (!taxCode.trim()) {
      setError(t(`${K}.required`, "Bắt buộc nhập"));
      return;
    }
    if (!period.dateFrom || !period.dateTo) {
      setError(t(`${K}.dateRequired`, "Chọn khoảng ngày"));
      return;
    }
    setError(undefined);
    const runId = stream.start();
    startOriginalPdfSync.mutate(
      {
        companyTaxCode: taxCode.trim(),
        syncType: direction === "IN" ? "purchase" : "sold",
        fromDate: period.dateFrom,
        toDate: period.dateTo,
        includeFailed,
        runId,
      },
      {
        // Không có HĐ nào cần tải: server kết thúc ngay, đóng terminal nếu lỡ sự kiện `done`.
        onSuccess: (res) => {
          if (!res.totalFound) stream.complete(runId);
        },
        onError: (err) =>
          stream.fail(
            extractV2ApiError(
              err,
              t(`${K}.startFailed`, "Không bắt đầu được tải PDF gốc"),
            ),
          ),
      },
    );
  };

  return {
    direction,
    setDirection,
    includeFailed,
    setIncludeFailed,
    taxCode,
    setTaxCode,
    error,
    period,
    progress,
    running: startOriginalPdfSync.isPending || status === "running",
    starting: startOriginalPdfSync.isPending,
    submit,
  };
}
