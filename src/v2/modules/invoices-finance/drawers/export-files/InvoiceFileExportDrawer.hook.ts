import "../../locales/invoicesSync.locale";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import { useInvoiceSyncPeriod } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type {
  InvoiceFileType,
  InvoiceSyncDirection,
} from "../../api/dtos/invoiceSync.dto";
import { invoiceFileExportApi } from "../../api/invoiceFileExportApi";
import {
  buildZipFileName,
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

  const download = useMutation({
    mutationFn: () =>
      scope === "selected"
        ? invoiceFileExportApi.downloadSelectedFiles(selectedIds, types)
        : invoiceFileExportApi.downloadRangeFiles(
            { direction, date_from: period.dateFrom, date_to: period.dateTo },
            types,
          ),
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
      onDone();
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
    canDownload:
      types.length > 0 &&
      (scope === "range" || selectedIds.length > 0) &&
      !download.isPending,
    submit: () => download.mutate(),
  };
}
