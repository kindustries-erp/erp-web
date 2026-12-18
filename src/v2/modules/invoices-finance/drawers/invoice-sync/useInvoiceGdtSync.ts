import { useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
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
  /** Lỗi khi gửi: 409 kèm `runId` thì nối vào lượt đang chạy, còn lại ghi vào terminal. */
  onStartError: (error: unknown, fallback: string) => void;
}

/**
 * Đồng bộ Cổng Thuế và tải lại XML. Lấy `runId` từ stream TRƯỚC khi gửi request
 * để terminal nhận đủ dòng đầu; request lỗi thì giao cho `onStartError`.
 */
export function useInvoiceGdtSync({
  stream,
  mutations,
  direction,
  dateFrom,
  dateTo,
  onStartError,
}: Input) {
  const { t } = useV2Translation();
  const { syncPortal, bulkDownloadXml } = mutations;
  const [result, setResult] = useState<PortalSyncResultDto | null>(null);

  const handleSync = () => {
    const runId = stream.start("gdt-range");
    setResult(null);
    syncPortal.mutate(
      { direction, dateFrom, dateTo, runId },
      {
        // Lượt chạy nền trả ngay số 0 kèm `note`: số liệu thật nằm ở dòng tổng kết của terminal.
        onSuccess: (res) => setResult(res.note ? null : res),
        onError: (error) =>
          onStartError(
            error,
            t(
              "v2.invoicesSync.gdt.requestFailed",
              "Không gửi được yêu cầu đồng bộ",
            ),
          ),
      },
    );
  };

  const handleBulkXml = () => {
    const runId = stream.start("xml-refetch");
    bulkDownloadXml.mutate(
      { direction, runId },
      {
        // Không có HĐ cần tải lại: server kết thúc lượt ngay, đóng terminal nếu lỡ sự kiện `done`.
        onSuccess: (res) => {
          if (!res.count) stream.complete(runId);
        },
        onError: (error) =>
          onStartError(
            error,
            t("v2.invoicesSync.gdt.bulkXmlFailed", "Không tải lại được XML"),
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
