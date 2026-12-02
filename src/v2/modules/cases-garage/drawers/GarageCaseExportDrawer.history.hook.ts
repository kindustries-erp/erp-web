import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { caseExportApi } from "../api/caseExportApi";
import { toCaseExportHistoryItem } from "./GarageCaseExportDrawer.helper";

const POLL_MS = 5000;
const FALLBACK_FILE_NAME = "Bang_ke_phieu_dich_vu.xlsx";

export const caseExportHistoryKey = ["cases-garage-export", "history"] as const;

/** Nguồn job xuất: API, khóa cache lịch sử và tên file dự phòng. */
export interface GarageExportHistorySource {
  api: Pick<
    typeof caseExportApi,
    "listBackgroundHistory" | "downloadBackgroundFile"
  >;
  queryKey: readonly string[];
  fallbackFileName: string;
}

const CASE_EXPORT_SOURCE: GarageExportHistorySource = {
  api: caseExportApi,
  queryKey: caseExportHistoryKey,
  fallbackFileName: FALLBACK_FILE_NAME,
};

const toastError = (error: unknown, fallback: string) =>
  useV2ToastStore.getState().showToast({
    title: (error instanceof Error && error.message) || fallback,
    variant: "destructive",
  });

/**
 * Lịch sử file đã xuất: hỏi lại mỗi 5 giây khi còn file đang tạo; file vừa yêu cầu tạo xong thì
 * tự tải một lần.
 */
export function useGarageCaseExportHistory(
  trackedJobId: string | null,
  source: GarageExportHistorySource = CASE_EXPORT_SOURCE,
) {
  const { api, queryKey, fallbackFileName } = source;
  const { t } = useV2Translation();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  const query = useQuery({
    queryKey: [...queryKey, page, pageSize],
    queryFn: () => api.listBackgroundHistory(page, pageSize),
    refetchOnWindowFocus: false,
    refetchInterval: (current) =>
      current.state.data?.items.some((item) => item.status === "RUNNING")
        ? POLL_MS
        : false,
  });

  const download = React.useCallback(
    async (jobId: string, fileName?: string) => {
      setDownloadingId(jobId);
      try {
        const blob = await api.downloadBackgroundFile(jobId);
        saveBlob(blob, fileName || fallbackFileName);
      } catch (error) {
        toastError(
          error,
          t(
            "v2.exportExcel.form.downloadFailed",
            "Không thể tải lại file XLSX.",
          ),
        );
      } finally {
        setDownloadingId(null);
      }
    },
    [t, api, fallbackFileName],
  );

  const rows = query.data?.items;
  const downloaded = React.useRef(new Set<string>());
  React.useEffect(() => {
    const ready = rows?.find(
      (row) => row.jobId === trackedJobId && row.canDownload,
    );
    if (!ready || downloaded.current.has(ready.jobId)) return;
    downloaded.current.add(ready.jobId);
    void download(ready.jobId, ready.fileName);
  }, [rows, trackedJobId, download]);

  const items = React.useMemo(
    () =>
      (rows ?? []).map((row) =>
        toCaseExportHistoryItem(row, {
          allRange: t("v2.exportExcel.history.allRange", "Tất cả"),
          ready: t("v2.exportExcel.history.statusReady", "Sẵn sàng tải"),
          failed: t("v2.exportExcel.history.statusFailed", "Thất bại"),
          running: (percent) =>
            t("v2.exportExcel.history.statusRunning", {
              defaultValue: "Đang tạo {{percent}}%",
              percent,
            }),
        }),
      ),
    [rows, t],
  );

  return {
    items,
    total: query.data?.total ?? 0,
    loading: query.isFetching,
    refresh: () => void query.refetch(),
    page,
    setPage,
    pageSize,
    setPageSize,
    downloadingId,
    download: (jobId: string) =>
      void download(jobId, rows?.find((r) => r.jobId === jobId)?.fileName),
  };
}
