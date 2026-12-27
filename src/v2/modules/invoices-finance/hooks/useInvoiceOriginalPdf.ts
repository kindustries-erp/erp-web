import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invoiceFilesPath } from "@/v2/core/invoices";
import { v2FilesKeys } from "@/v2/shared/files";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { invoiceOriginalPdfApi as api } from "../api/invoiceOriginalPdfApi";
import { invalidateInvoiceLists } from "../api/mutations/invalidateInvoiceLists";

export const invoiceOriginalPdfLookupKey = (id: string) => [
  "finance-invoices",
  "original-pdf",
  id,
];

const K = "v2.invoices.originalPdf";

/**
 * PDF gốc một hóa đơn: đọc thông tin tra cứu khi `enabled` (tab Tài liệu & PDF đang mở), tải lại và
 * tải lên tay. Xong thì làm mới bảng, chi tiết, tra cứu (đều dưới `finance-invoices`) và danh sách tệp.
 */
export function useInvoiceOriginalPdf(invoiceId: string, enabled: boolean) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const showToast = useV2ToastStore((s) => s.showToast);

  const lookup = useQuery({
    queryKey: invoiceOriginalPdfLookupKey(invoiceId),
    queryFn: () => api.getLookupInfo(invoiceId),
    enabled: enabled && Boolean(invoiceId),
    staleTime: 60_000,
  });

  const refresh = () => {
    invalidateInvoiceLists(queryClient);
    void queryClient.invalidateQueries({
      queryKey: v2FilesKeys.list(invoiceFilesPath(invoiceId)),
    });
  };
  const fail = (title: string) => (error: unknown) =>
    showToast({
      title,
      description: extractV2ApiError(error, title),
      variant: "destructive",
    });

  const download = useMutation({
    mutationFn: () => api.download(invoiceId),
    onSuccess: (res) => {
      refresh();
      showToast(
        res.success
          ? {
              title: t(`${K}.downloaded`, "Đã tải PDF gốc"),
              variant: "success",
            }
          : {
              title: t(`${K}.downloadFailed`, "Không tải được PDF gốc"),
              description: res.pdfError ?? undefined,
              variant: "destructive",
            },
      );
    },
    onError: fail(t(`${K}.downloadFailed`, "Không tải được PDF gốc")),
  });

  const upload = useMutation({
    mutationFn: (file: File) => api.upload(invoiceId, file),
    onSuccess: () => {
      refresh();
      showToast({
        title: t(`${K}.uploaded`, "Đã tải lên PDF"),
        variant: "success",
      });
    },
    onError: fail(t(`${K}.uploadFailed`, "Tải lên PDF thất bại")),
  });

  const rejectUpload = (reason: "type" | "size" | "count") =>
    showToast({
      title: t(`${K}.uploadFailed`, "Tải lên PDF thất bại"),
      description:
        reason === "size"
          ? t(`${K}.tooLarge`, "Tệp vượt quá 10 MB")
          : t(`${K}.notPdf`, "Chỉ nhận một tệp PDF"),
      variant: "destructive",
    });

  return { lookup, download, upload, rejectUpload };
}
