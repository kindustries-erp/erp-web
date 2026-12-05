import { createV2OwnerFilesApi } from "@/v2/shared/files";
import type { V2ToastPayload } from "@/v2/shared/stores/useV2ToastStore";
import { invoicesFinanceApi } from "../api/financeInvoiceV2Api";

type Translate = (key: string, fallback?: string) => string;
type ShowToast = (payload: V2ToastPayload) => void;

function triggerDownload(url: string, fileName?: string): void {
  const link = document.createElement("a");
  link.href = url;
  if (fileName) link.download = fileName;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  triggerDownload(url, fileName);
  URL.revokeObjectURL(url);
}

/** Tải XML hóa đơn (qua pre-signed URL legacy khi có `xmlFileKey`) */
export async function downloadInvoiceXml(
  invoiceId: string,
  showToast: ShowToast,
  t: Translate,
): Promise<void> {
  try {
    const { url } = await invoicesFinanceApi.getLegacyDownloadUrl(
      invoiceId,
      "xml",
    );
    triggerDownload(url, `invoice_${invoiceId}.xml`);
  } catch {
    showToast({
      title: t(
        "v2.invoices.detail.downloadFailed",
        "Không thể tải tệp hóa đơn",
      ),
      variant: "destructive",
    });
  }
}

/** Tải PDF hóa đơn: ưu tiên file đính kèm V2 (1 file tải trực tiếp, >1 file tải ZIP), fallback V1 */
export async function downloadInvoicePdf(
  invoiceId: string,
  showToast: ShowToast,
  t: Translate,
): Promise<void> {
  try {
    const filesApi = createV2OwnerFilesApi(
      `/api/v2/invoices/${invoiceId}/attachments`,
    );
    const list = await filesApi.list();
    if (list.items.length > 1) {
      showToast({
        title: t(
          "v2.invoices.detail.downloadStarted",
          "Đang tải tệp hóa đơn...",
        ),
      });
      const blob = await invoicesFinanceApi.downloadAttachmentsZip(invoiceId);
      saveBlob(blob, `invoice_${invoiceId}_pdfs.zip`);
      return;
    }
    if (list.items.length === 1) {
      const first = list.items[0]!;
      const res = await filesApi.downloadUrl(first.id, false);
      triggerDownload(res.url, first.fileName);
      return;
    }
    const { url } = await invoicesFinanceApi.getLegacyDownloadUrl(
      invoiceId,
      "pdf",
    );
    triggerDownload(url, `invoice_${invoiceId}.pdf`);
  } catch {
    showToast({
      title: t(
        "v2.invoices.detail.downloadFailed",
        "Không thể tải tệp hóa đơn",
      ),
      variant: "destructive",
    });
  }
}
