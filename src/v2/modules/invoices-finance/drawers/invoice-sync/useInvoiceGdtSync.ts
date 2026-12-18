import { useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  InvoiceSyncDirection,
  PortalSyncResultDto,
} from "../../api/dtos/invoiceSync.dto";
import type {
  InvoiceSyncMutations,
  InvoiceSyncStream,
} from "./invoiceSyncDrawerV2.type";

interface Input {
  stream: InvoiceSyncStream;
  mutations: InvoiceSyncMutations;
  direction: InvoiceSyncDirection;
  dateFrom: string;
  dateTo: string;
}

/**
 * Đồng bộ Cổng Thuế và tải lại XML. Lấy `runId` từ stream TRƯỚC khi gửi request
 * để terminal nhận đủ dòng đầu; request lỗi thì ghi dòng lỗi vào terminal.
 */
export function useInvoiceGdtSync({
  stream,
  mutations,
  direction,
  dateFrom,
  dateTo,
}: Input) {
  const { t } = useV2Translation();
  const { syncPortal, bulkDownloadXml } = mutations;
  const [result, setResult] = useState<PortalSyncResultDto | null>(null);

  const handleSync = () => {
    const runId = stream.start();
    setResult(null);
    syncPortal.mutate(
      { direction, dateFrom, dateTo, runId },
      {
        // Lượt chạy nền trả ngay số 0 kèm `note`: số liệu thật nằm ở dòng tổng kết của terminal.
        onSuccess: (res) => setResult(res.note ? null : res),
        onError: (error) =>
          stream.fail(
            extractV2ApiError(
              error,
              t(
                "v2.invoicesSync.gdt.requestFailed",
                "Không gửi được yêu cầu đồng bộ",
              ),
            ),
          ),
      },
    );
  };

  const handleBulkXml = () => {
    const runId = stream.start();
    bulkDownloadXml.mutate(
      { direction, runId },
      {
        // Không có HĐ cần tải lại: server kết thúc lượt ngay, đóng terminal nếu lỡ sự kiện `done`.
        onSuccess: (res) => {
          if (!res.count) stream.complete(runId);
        },
        onError: (error) =>
          stream.fail(
            extractV2ApiError(
              error,
              t("v2.invoicesSync.gdt.bulkXmlFailed", "Không tải lại được XML"),
            ),
          ),
      },
    );
  };

  return {
    result,
    clearResult: () => setResult(null),
    handleSync,
    handleBulkXml,
    syncing: syncPortal.isPending,
    bulkXmlLoading: bulkDownloadXml.isPending,
  };
}
