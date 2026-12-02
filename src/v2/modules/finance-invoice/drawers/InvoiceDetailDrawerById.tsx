import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../financeInvoiceSync.locale";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";
import { InvoiceShapeDetailDrawer } from "./InvoiceShapeDetailDrawer";

export interface InvoiceDetailDrawerByIdProps {
  invoiceId: string;
  open: boolean;
  onClose: () => void;
}

/**
 * Drawer chi tiết hóa đơn mở theo id (tab Thông tin và Tài liệu, gồm PDF đính kèm).
 * Dùng khi module khác chỉ có id hóa đơn, qua tầng `v2/app/composition`.
 */
export function InvoiceDetailDrawerById({
  invoiceId,
  open,
  onClose,
}: InvoiceDetailDrawerByIdProps) {
  const { t } = useV2Translation();
  const detail = useInvoiceDetailQuery(invoiceId);

  if (detail.data) {
    return (
      <InvoiceShapeDetailDrawer
        key={detail.data.id}
        invoice={detail.data}
        open={open}
        onClose={onClose}
      />
    );
  }

  const failed = detail.error || (!detail.isPending && !detail.data);
  return (
    <V2StandardDrawer
      id={`invoice:${invoiceId}`}
      open={open}
      mode="view"
      onClose={onClose}
      title={t("v2.financeInvoiceSync.detail.title")}
      size="xl"
      loading={detail.isPending}
      error={
        failed
          ? extractV2ApiError(
              detail.error,
              t("v2.financeInvoiceSync.detail.loadFailed"),
            )
          : null
      }
    />
  );
}
