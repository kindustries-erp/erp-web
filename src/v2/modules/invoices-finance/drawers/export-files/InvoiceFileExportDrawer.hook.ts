import "../../locales/invoicesSync.locale";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import { useInvoiceSyncPeriod } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  InvoiceFileType,
  InvoiceSyncDirection,
} from "../../api/dtos/invoiceSync.dto";
import { invoiceFileExportApi } from "../../api/invoiceFileExportApi";
import {
  buildZipFileName,
  buildZipRequest,
  pickFileTypes,
  type InvoiceFileScope,
} from "./invoiceFileExport.helper";

const K = "v2.invoicesSync.exportFiles";

/** Phạm vi (dòng đang chọn / kỳ), loại file và tải ZIP PDF/XML */
export function useInvoiceFileExportDrawer(
  direction: InvoiceSyncDirection,
  selectedIds: string[],
  onDone: () => void,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const period = useInvoiceSyncPeriod();
  const [scope, setScope] = useState<InvoiceFileScope>(
    selectedIds.length > 0 ? "selected" : "range",
  );
  const [flags, setFlags] = useState<Record<InvoiceFileType, boolean>>({
    pdf: true,
    xml: false,
  });
  const types = pickFileTypes(flags);

  const request = buildZipRequest({
    direction,
    scope,
    ids: selectedIds,
    types,
    dateFrom: period.dateFrom,
    dateTo: period.dateTo,
  });

  const preview = useQuery({
    queryKey: ["invoices-finance", "files-zip-preview", request],
    queryFn: () => invoiceFileExportApi.preview(request!),
    enabled: Boolean(request),
    retry: false,
    gcTime: 0,
  });

  // Đóng drawer thì lượt tải vẫn chạy tiếp; xong không được đóng nhầm drawer vừa mở lại.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const download = useMutation({
    mutationFn: () => invoiceFileExportApi.download(request!),
    onSuccess: (blob) => {
      saveBlob(
        blob,
        buildZipFileName({
          direction,
          scope,
          count: selectedIds.length,
          dateFrom: period.dateFrom,
          dateTo: period.dateTo,
        }),
      );
      showToast({
        title: t(`${K}.success`, "Đã tải file ZIP"),
        variant: "success",
      });
      if (mounted.current) onDone();
    },
    onError: (error) =>
      showToast({
        title:
          (error instanceof Error && error.message) ||
          t(`${K}.failed`, "Không tải được file"),
        variant: "destructive",
      }),
  });

  return {
    period,
    scope,
    setScope,
    flags,
    toggle: (type: InvoiceFileType, on: boolean) =>
      setFlags((prev) => ({ ...prev, [type]: on })),
    typeError: types.length === 0,
    downloading: download.isPending,
    preview: request ? preview.data : undefined,
    previewing: preview.isFetching,
    previewError: preview.error
      ? extractV2ApiError(
          preview.error,
          t(`${K}.previewFailed`, "Không đếm được số hóa đơn"),
        )
      : null,
    // Đếm trước bị lỗi vẫn cho tải: server kiểm lại giới hạn và báo lỗi rõ.
    canDownload:
      Boolean(request) &&
      !preview.isFetching &&
      !download.isPending &&
      (!preview.data ||
        (!preview.data.overLimit && preview.data.fileCount > 0)),
    submit: () => download.mutate(),
  };
}
