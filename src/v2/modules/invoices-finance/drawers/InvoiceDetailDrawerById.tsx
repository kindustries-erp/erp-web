import { V2DrawerSize, V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import {
  type InvoiceBranchRef,
  type InvoiceDetailMode,
  type InvoiceDetailTabKey,
  type UpdateInvoicePayload,
} from "@/v2/core/invoices";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";
import { InvoiceDrawerWithNetoff } from "./InvoiceDrawerWithNetoff";

export interface InvoiceDetailDrawerByIdProps {
  invoiceId: string;
  open: boolean;
  onClose: () => void;
  initialTab?: InvoiceDetailTabKey;
  mode?: InvoiceDetailMode;
  branchOptions?: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  canEdit?: boolean;
  saving?: boolean;
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>;
}

/**
 * Drawer chi tiết hóa đơn mở theo id (tab Thông tin và Tài liệu, gồm PDF đính kèm).
 * Dùng khi module khác chỉ có id hóa đơn, hoặc nhiều slot hóa đơn mở song song.
 */
export function InvoiceDetailDrawerById({
  invoiceId,
  open,
  onClose,
  initialTab,
  mode,
  branchOptions,
  branchMap,
  canEdit,
  saving,
  onSave,
}: InvoiceDetailDrawerByIdProps) {
  const { t } = useV2Translation();
  const detail = useInvoiceDetailQuery(invoiceId);

  if (detail.data) {
    return (
      <InvoiceDrawerWithNetoff
        key={detail.data.id}
        invoice={detail.data}
        open={open}
        onClose={onClose}
        initialTab={initialTab}
        mode={mode}
        branchOptions={branchOptions}
        branchMap={branchMap}
        canEdit={canEdit}
        saving={saving}
        onSave={onSave}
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
      size={V2DrawerSize.MD}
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
